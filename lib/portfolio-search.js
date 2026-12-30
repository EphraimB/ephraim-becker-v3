import projects from '../data/projects.json';

export const normalize = (value) => value.toLowerCase().normalize('NFKD')
  .replace(/\p{Diacritic}/gu, '').replace(/[^\p{Letter}\p{Number}+#]+/gu, ' ').trim();

const facetsById = new Map();

function facetIds(type, values) {
  return values.filter(Boolean).map((label) => {
    const id = `${type}:${label}`;
    facetsById.set(id, { id, label, type });
    return id;
  });
}

function completionYear(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value)
    ? date.getUTCFullYear()
    : null;
}

export const projectIndex = projects.map((project) => {
  const development = project.vibeCoded ? 'AI co-creations' : 'Hand-coded';
  const facets = [
    ...facetIds('Category', [project.category]),
    ...facetIds('Technology', project.technologies ?? []),
    ...facetIds('Tag', project.tags ?? []),
    ...facetIds('Development', [development]),
    ...facetIds('Status', [project.status]),
  ];
  return {
    project,
    facets,
    year: completionYear(project.finished),
    terms: normalize([
      project.title, project.description, project.details, project.takeaways,
      project.started, project.finished, ...facets.map((id) => facetsById.get(id).label),
      ...(project.links ?? []).map((link) => link.description),
    ].join(' ')),
    name: normalize(project.title),
  };
});

export const completionYears = [...new Set(projectIndex.map(({ year }) => year).filter((year) => year !== null))]
  .sort((a, b) => a - b);
export const NO_COMPLETION_DATE = 'undated';
export const getFacet = (id) => facetsById.get(id);

function validFacets(values) {
  return [...new Set(values.filter((id) => facetsById.has(id)))];
}

function validYearSelections(values) {
  const years = values.map((value) => /^\d{4}$/.test(value) ? Number(value) : value);
  return [...new Set(years.filter((year) => year === NO_COMPLETION_DATE || completionYears.includes(year)))];
}

function validRangeBound(value) {
  if (!/^\d{4}$/.test(value)) return null;
  const year = Number(value);
  return year >= completionYears[0] && year <= completionYears.at(-1) ? year : null;
}

function readPortfolioFilters(params) {
  const from = validRangeBound(params.get('from'));
  const to = validRangeBound(params.get('to'));
  return {
    facets: validFacets(params.getAll('facet')),
    years: validYearSelections(params.getAll('year')),
    from,
    to: from !== null && to !== null && to < from ? null : to,
  };
}

export function readCriteria(params) {
  const archiveSort = params.get('archiveSort');
  const archiveView = params.get('archiveView');
  return {
    archiveSort: ['newest', 'oldest', 'az', 'za'].includes(archiveSort) ? archiveSort : null,
    archiveDate: params.get('archiveDate') === 'oldest' ? 'oldest' : 'newest',
    archiveAlphabetical: params.get('archiveAlphabetical') === 'za' ? 'za' : 'az',
    archiveView: ['compact', 'list', 'titles'].includes(archiveView) ? archiveView : 'cards',
    query: params.get('q') ?? '',
    ...readPortfolioFilters(params),
    sort: params.get('sort') === 'oldest' ? 'oldest' : 'newest',
  };
}

export function writePortfolioFilters(params, { facets = [], years = [], from = null, to = null }) {
  const lower = validRangeBound(from);
  const upper = validRangeBound(to);
  const selections = {
    facet: validFacets(facets),
    year: validYearSelections(years).map(String),
    from: lower !== null ? [String(lower)] : [],
    to: upper !== null && (lower === null || upper >= lower) ? [String(upper)] : [],
  };
  for (const [key, values] of Object.entries(selections)) {
    const current = params.getAll(key);
    if (current.length === values.length && current.every((value, index) => value === values[index])) continue;
    params.delete(key);
    for (const value of values) params.append(key, value);
  }
}

export function writeCriteria(params, criteria) {
  for (const key of ['q', 'sort']) params.delete(key);
  if (criteria.query) params.set('q', criteria.query);
  writePortfolioFilters(params, criteria);
  if (criteria.sort === 'oldest') params.set('sort', 'oldest');
}

export const emptyCriteria = { query: '', facets: [], years: [], from: null, to: null, sort: 'newest' };

const queryFacets = new Map();
for (const facet of facetsById.values()) {
  if (facet.type === 'Tag') continue;
  const phrase = normalize(facet.label);
  queryFacets.set(phrase, [...(queryFacets.get(phrase) ?? []), facet]);
}
const longestFacet = Math.max(...[...queryFacets.keys()].map((phrase) => phrase.split(' ').length));
const queryYear = /^(?:19|20)\d{2}$/;

export function interpretPortfolioQuery(query) {
  const words = normalize(query.replace(/(\d{4})\s*[-–—]\s*(?=\d{4})/g, '$1 to ')).split(' ').filter(Boolean);
  const facets = [];
  const years = [];
  const remaining = [];
  let sort = null;
  let unfinished = false;
  const projectIntent = words.some((word) => /^projects?$/.test(word)) ||
    /^(?:(?:show|find|list) (?:me )?(?:all |my )?)?everything\b/.test(words.join(' '));

  for (let i = 0; i < words.length;) {
    const [word, next, end] = words.slice(i, i + 3);
    const leadingSort = projectIntent && /^(?:(?:show|find|list) )?(?:me )?(?:all |my |the )?$/.test(words.slice(0, i).join(' ') + (i ? ' ' : ''));
    if ((word === 'newest' || word === 'oldest') && (!next || next === 'first' || /^projects?$/.test(next) || leadingSort)) {
      sort = word;
      i += next === 'first' ? 2 : 1;
    } else if (word === 'first' && sort && (/^projects?$/.test(words[i - 1]) || !remaining.includes(i - 1))) {
      // Completes a sort split by other words, as in "oldest projects first".
      i++;
    } else if (queryYear.test(word)) {
      const range = (next === 'to' || next === 'through' || (next === 'and' && words[i - 1] === 'between')) && queryYear.test(end);
      const from = Number(word);
      const to = range ? Number(end) : from;
      years.push([Math.min(from, to), Math.max(from, to)]);
      i += range ? 3 : 1;
    } else if (word === 'unfinished' || (word === 'not' && next === 'finished')) {
      unfinished = true;
      i += word === 'not' ? 2 : 1;
    } else {
      const prefix = words.slice(Math.max(0, i - 2), i).join(' ');
      const technologyContext = /(?:^| )(?:using|with)$/.test(prefix);
      let match;
      let size = Math.min(longestFacet, words.length - i);
      for (; size > 0; size--) {
        const phrase = words.slice(i, i + size).join(' ');
        const candidates = queryFacets.get(phrase);
        match = candidates?.find(({ type }) => type === (technologyContext ? 'Technology' : 'Category')) ?? candidates?.[0];
        if (match) break;
      }
      if (match) {
        facets.push(match.id);
        i += size;
      } else {
        remaining.push(i);
        i++;
      }
    }
  }

  const hasConditions = Boolean(facets.length || years.length || sort || unfinished);
  const prose = projectIntent || hasConditions;
  const unmatched = new Set(remaining);
  const textWords = remaining.filter((index) => {
    const word = words[index];
    const beforeCondition = index + 1 < words.length && !unmatched.has(index + 1);
    const afterCondition = index > 0 && !unmatched.has(index - 1);
    if (word === 'built' && words[index + 1] === 'with' && !unmatched.has(index + 2) && index + 2 < words.length) return false;
    if ((beforeCondition || /^projects?$/.test(words[index - 1] ?? '')) &&
        /^(?:from|in|during|using|involving|between|with)$/.test(word)) return false;
    return word !== 'and' || !(beforeCondition || afterCondition);
  }).map((index) => words[index]);
  // Preserve meaningful unmatched words, including unsupported operators, for text search.
  const text = prose ? textWords.join(' ')
    .replace(/^(?:show|find|list)(?: me)?\b\s*/, '')
    .replace(/^(?:all|my|the)\b\s*/, '')
    .replace(/\b(?:all|my|the) (?=projects?\b|everything\b)/g, '')
    .replace(/\b(?:projects?|everything)\b/g, '')
    .replace(/\s+/g, ' ').trim() : normalize(query);
  return { facets: [...new Set(facets)], years, sort, unfinished, projectIntent, text };
}

export function filterProjects(criteria, interpreted = interpretPortfolioQuery(criteria.query)) {
  const tokens = interpreted.text.split(' ').filter(Boolean);
  const groups = new Map();
  for (const id of validFacets(criteria.facets)) {
    const { type } = getFacet(id);
    if (!groups.has(type)) groups.set(type, []);
    groups.get(type).push(id);
  }
  const facetGroups = [...groups.values()];
  const years = criteria.years ?? [];
  const hasRange = criteria.from != null || criteria.to != null;
  const matchesCompletion = (year) =>
    (!years.length && !hasRange) ||
    years.includes(year ?? NO_COMPLETION_DATE) ||
    (hasRange && year !== null && year >= (criteria.from ?? -Infinity) && year <= (criteria.to ?? Infinity));
  const timeOf = ({ project }) => Date.parse(project.finished) || Infinity;
  const sort = criteria.archiveSort ?? interpreted.sort ?? criteria.sort;
  const direction = sort === 'oldest' ? 1 : -1;
  return projectIndex.filter((entry) =>
    tokens.every((token) => interpreted.projectIntent
      ? ` ${entry.terms} `.includes(` ${token} `)
      : entry.terms.includes(token)) &&
    facetGroups.every((group) => group.some((facet) => entry.facets.includes(facet))) &&
    interpreted.facets.every((facet) => entry.facets.includes(facet)) &&
    (!interpreted.unfinished || normalize(entry.project.status ?? '') !== 'finished') &&
    interpreted.years.every(([from, to]) => entry.year !== null && entry.year >= from && entry.year <= to) &&
    matchesCompletion(entry.year)
  ).sort((a, b) => {
    if (sort === 'az' || sort === 'za') {
      const order = a.project.title.localeCompare(b.project.title);
      return sort === 'az' ? order : -order;
    }
    if (interpreted.sort && !!a.year !== !!b.year) return a.year ? -1 : 1;
    return direction * (timeOf(a) - timeOf(b));
  });
}
