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

// How a project was made. `id` is its shelf in the URL, and `phrases` are other ways to search for it.
// `short` is the button beside the shelves, where a phone shows only the second word.
// A project can have one mark, both, or none if `made` is missing in data/projects.json.
export const marks = {
  hand: {
    id: 'by-hand',
    label: 'Made by hand',
    short: ['By', 'hand'],
    phrases: ['by hand', 'handmade', 'hand made', 'hand coded', 'coded by hand', 'hand built', 'built by hand'],
  },
  ai: {
    id: 'with-ai',
    label: 'Made with AI',
    short: ['With', 'AI'],
    phrases: ['ai', 'with ai', 'made by ai', 'coded with ai', 'built with ai', 'vibe coded', 'vibe coding'],
  },
};

export const projectMarks = (project) =>
  [project.made ?? []].flat().map((made) => ({ made, ...marks[made] }));

const finishTime = (project) => Date.parse(project.finished) || Infinity;

// The rack's order: the numbered `front` slates first, then the newest.
const rackOrder = [...projects].sort((a, b) =>
  (a.front ?? Infinity) - (b.front ?? Infinity) || finishTime(b) - finishTime(a) || 0
);

export const projectIndex = rackOrder.map((project) => {
  const facets = [
    ...facetIds('Category', [project.category]),
    ...facetIds('Technology', (project.technologies ?? []).map(({ name }) => name)),
    ...facetIds('Tag', project.tags ?? []),
    ...facetIds('Shelf', [project.shelf]),
    ...facetIds('Development', projectMarks(project).map(({ label }) => label)),
    ...facetIds('Status', [project.status]),
  ];
  return {
    project,
    facets,
    year: completionYear(project.finished),
    terms: normalize([
      project.title, project.hook, project.story, project.description, project.details, project.takeaways,
      project.started, project.finished, ...facets.map((id) => facetsById.get(id).label),
      ...(project.links ?? []).map((link) => link.description),
    ].join(' ')),
    name: normalize(project.title),
  };
});

// Shelves come from the projects, so a new `shelf` name in data/projects.json adds one.
export const shelves = [...new Set(projectIndex.map(({ project }) => project.shelf).filter(Boolean))]
  .map((label) => ({ id: normalize(label).replaceAll(' ', '-'), label, facet: `Shelf:${label}` }));

const shelvesById = new Map([
  ...shelves,
  ...Object.values(marks).map(({ id, label }) => ({ id, label, facet: `Development:${label}` })),
].map((shelf) => [shelf.id, shelf]));

export const getShelf = (id) => shelvesById.get(id);
export const getFacet = (id) => facetsById.get(id);

export function readCriteria(params) {
  const shelf = params.get('shelf');
  return {
    query: params.get('q') ?? '',
    shelf: shelvesById.has(shelf) ? shelf : null,
  };
}

export function writeCriteria(params, { query = '', shelf = null }) {
  for (const [key, value] of Object.entries({ q: query, shelf })) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
}

const queryFacets = new Map();
for (const facet of facetsById.values()) {
  if (facet.type === 'Tag') continue;
  const phrase = normalize(facet.label);
  queryFacets.set(phrase, [...(queryFacets.get(phrase) ?? []), facet]);
}
for (const { label, phrases } of Object.values(marks)) {
  for (const phrase of phrases) queryFacets.set(phrase, [getFacet(`Development:${label}`)].filter(Boolean));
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
  const shelf = getShelf(criteria.shelf);
  const matches = projectIndex.filter((entry) =>
    tokens.every((token) => interpreted.projectIntent
      ? ` ${entry.terms} `.includes(` ${token} `)
      : entry.terms.includes(token)) &&
    (!shelf || entry.facets.includes(shelf.facet)) &&
    interpreted.facets.every((facet) => entry.facets.includes(facet)) &&
    (!interpreted.unfinished || normalize(entry.project.status ?? '') !== 'finished') &&
    interpreted.years.every(([from, to]) => entry.year !== null && entry.year >= from && entry.year <= to)
  );
  if (!interpreted.sort) return matches;

  const direction = interpreted.sort === 'oldest' ? 1 : -1;
  return matches.sort((a, b) => {
    if (!!a.year !== !!b.year) return a.year ? -1 : 1;
    return direction * (finishTime(a.project) - finishTime(b.project));
  });
}
