import { normalize } from './portfolio-search';

export const citySectors = [
  { id: 'suite', route: '/', title: 'Citizen Suite', x: 0, y: 0, icon: 'suite', color: '#ff5722', rgb: '255, 87, 34', label: 'ACTIVE NEXUS // CITIZEN SUITE', desc: 'Central colony command penthouse' },
  { id: 'portfolio', route: '/portfolio', title: 'Portfolio Archives', x: -449, y: -30, icon: 'portfolio', color: '#c259ff', rgb: '194, 89, 255', label: 'SECTOR 01 // PORTFOLIO', desc: 'Retrospective engineering files' },
  { id: 'research', route: '/research', title: 'Research Lab', x: -449, y: 30, icon: 'research', color: '#ffb300', rgb: '255, 179, 0', label: 'SECTOR 02 // RESEARCH', desc: 'Speculative quantum engineering & future colony concepts' },
  { id: 'museum', route: '/museum', title: 'Ares City Museum', x: 180, y: 80, icon: 'museum', color: '#00f0ff', rgb: '0, 240, 255', label: 'COLONY HISTORY // MUSEUM', desc: 'Colony history & website engineering blueprints' },
];

export const pillBay = {
  id: 'pill', route: '/research/nanobot-pill', title: 'BCI Nanobot Pill Bay',
  x: -449, y: 30, icon: 'brain', desc: 'Research Lab sub-sector',
};

export const parkSector = {
  id: 'neurodiversity', route: '/park', title: 'Ares City Park', x: 150, y: -100,
  icon: 'leaf', color: '#00ff88', rgb: '0, 255, 136', label: 'BIOSPHERE // CITY PARK',
  desc: 'Central entrance and Neurodiversity Lawn',
};

export const parkDistricts = [
  { route: '/neurodiversity', title: 'District Welcome Hub', icon: 'satellite' },
  { route: '/neurodiversity/comms-grove', title: 'Comms Grove & Bridges', icon: 'dish' },
  { route: '/neurodiversity/sensory-garden', title: 'Sensory Garden Biome', icon: 'leaf' },
  { route: '/neurodiversity/lexicon-pavilion', title: 'Synaptic Map Pavilion', icon: 'galaxy' },
  { route: '/neurodiversity/meetup-campfire', title: 'Community Hearth Campfire', icon: 'campfire' },
].map((district) => ({ ...district, x: parkSector.x, y: parkSector.y }));

function cityResult(sector, href = sector.route) {
  return { id: sector.route, title: sector.title, route: sector.route, href,
    icon: sector.icon, kind: 'city' };
}

const navigable = [...citySectors, pillBay];
const locations = new Map(navigable.map((sector) => [sector.route, sector]));

const cityIndex = [...navigable, parkSector, ...parkDistricts].map((sector) => ({
  ...cityResult(sector, locations.has(sector.route) ? sector.route : null),
  terms: normalize([sector.title, sector.route, sector.desc, sector.label].join(' ')),
  name: normalize(sector.title),
}));

export function searchCity(query, pathname) {
  const normalized = normalize(query);
  if (!normalized) return citySectors.map((sector) => cityResult(sector));

  const tokens = normalized.split(' ');
  const rank = (item) => (
    (item.name === normalized ? 24 : item.name.startsWith(normalized) ? 12 : item.name.includes(normalized) ? 6 : 0)
    + (item.route === pathname || item.route.startsWith(`${pathname}/`) ? 2 : 0)
  );
  return cityIndex.filter((item) => tokens.every((token) => item.terms.includes(token)))
    .sort((left, right) => rank(right) - rank(left));
}

export function cyclingEstimate(origin, destination) {
  const from = locations.get(origin);
  const to = locations.get(destination);
  if (!from || !to || from === to) return null;

  // Original cycling routes use the sector coordinates at 10 meters per unit and 5 m/s.
  const meters = Math.round(Math.hypot(to.x - from.x, to.y - from.y)) * 10;
  if (!meters) return null;
  const seconds = Math.round(meters / 5);
  const distance = meters >= 1000 ? `${Number((meters / 1000).toFixed(1))} km` : `${meters} m`;
  const duration = [
    seconds >= 60 ? `${Math.floor(seconds / 60)}m` : '',
    seconds % 60 ? `${seconds % 60}s` : '',
  ].filter(Boolean).join(' ');
  return { distance, duration };
}
