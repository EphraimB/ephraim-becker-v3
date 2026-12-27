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

export function filterProjects(criteria) {
  const tokens = normalize(criteria.query).split(' ').filter(Boolean);
  const yearOf = ({ year }) => year ?? completionYears.at(-1);
  const timeOf = ({ project }) => Date.parse(project.finished) || Infinity;
  const direction = criteria.sort === 'oldest' ? 1 : -1;
  return projectIndex.filter((entry) =>
    tokens.every((token) => entry.terms.includes(token)) &&
    criteria.facets.every((facet) => entry.facets.includes(facet)) &&
    (!criteria.from || yearOf(entry) >= criteria.from) &&
    (!criteria.to || yearOf(entry) <= criteria.to)
  ).sort((a, b) => direction * (timeOf(a) - timeOf(b)));
}

export function suggestedFacets(matches, active) {
  const counts = new Map();
  for (const { facets } of matches) {
    for (const id of facets) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return [...counts]
    .filter(([id, count]) => count < matches.length && !active.includes(id))
    .map(([id, count]) => ({ ...getFacet(id), count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}
