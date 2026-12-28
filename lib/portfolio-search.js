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
    // Concept and undated work previously occupied the newest year in the archive.
    year: Number(project.finished?.match(/^\d{4}/)?.[0]) || null,
    terms: normalize([
      project.title, project.description, project.details, project.takeaways,
      project.started, project.finished, ...facets.map((id) => facetsById.get(id).label),
      ...(project.links ?? []).map((link) => link.description),
    ].join(' ')),
    name: normalize(project.title),
  };
});

export const completionYears = [...new Set(projectIndex.map(({ year }) => year).filter(Boolean))].sort((a, b) => a - b);
export const getFacet = (id) => facetsById.get(id);

export function readCriteria(params) {
  const years = completionYears;
  const lower = Number(params.get('from'));
  const upper = Number(params.get('to'));
  const from = lower >= years[0] && lower <= years.at(-1) ? lower : null;
  const to = upper >= years[0] && upper <= years.at(-1) ? upper : null;
  return {
    query: params.get('q') ?? '',
    facets: [...new Set(params.getAll('facet').filter((id) => facetsById.has(id)))],
    from, to: from && to && to < from ? from : to,
    sort: params.get('sort') === 'oldest' ? 'oldest' : 'newest',
  };
}

export function writeCriteria(params, criteria) {
  for (const key of ['q', 'facet', 'from', 'to', 'sort']) params.delete(key);
  if (criteria.query) params.set('q', criteria.query);
  for (const id of criteria.facets) params.append('facet', id);
  if (criteria.from) params.set('from', criteria.from);
  if (criteria.to) params.set('to', criteria.to);
  if (criteria.sort === 'oldest') params.set('sort', 'oldest');
}

export const emptyCriteria = { query: '', facets: [], from: null, to: null, sort: 'newest' };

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
  const facets = [...criteria.facets, ...interpreted.facets];
  const yearOf = ({ year }) => year ?? completionYears.at(-1);
  const timeOf = ({ project }) => Date.parse(project.finished) || Infinity;
  const direction = (interpreted.sort ?? criteria.sort) === 'oldest' ? 1 : -1;
  return projectIndex.filter((entry) =>
    tokens.every((token) => interpreted.projectIntent
      ? ` ${entry.terms} `.includes(` ${token} `)
      : entry.terms.includes(token)) &&
    facets.every((facet) => entry.facets.includes(facet)) &&
    (!interpreted.unfinished || normalize(entry.project.status ?? '') !== 'finished') &&
    interpreted.years.every(([from, to]) => entry.year !== null && entry.year >= from && entry.year <= to) &&
    (!criteria.from || yearOf(entry) >= criteria.from) &&
    (!criteria.to || yearOf(entry) <= criteria.to)
  ).sort((a, b) => {
    if (interpreted.sort && !!a.year !== !!b.year) return a.year ? -1 : 1;
    return direction * (timeOf(a) - timeOf(b));
  });
}
