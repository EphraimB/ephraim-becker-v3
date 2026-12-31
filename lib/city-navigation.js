import projects from '../data/projects.json';

// `name` is what the island and the city view call a place, and `title` is what it's called in Ares City.
// `here` finishes the sentence "You’re…", and `about` says what someone will find there.
export const citySectors = [
  { id: 'suite', route: '/', name: 'Home', title: 'Citizen Suite', here: 'at Home', about: 'About me and my interests',
    x: 0, y: 0, icon: 'suite', background: '/assets/images/backgrounds/citizen-suite.webp' },
  { id: 'portfolio', route: '/portfolio', name: 'Projects', title: 'Portfolio Archives', here: 'in Projects', about: `${projects.length} things I’ve made`,
    x: -449, y: -30, icon: 'portfolio', background: '/assets/images/backgrounds/metropolis-core.webp' },
  { id: 'museum', route: '/museum', name: 'Museum', title: 'Ares City Museum', here: 'in the Museum', about: 'How this website works',
    x: 180, y: 80, icon: 'museum', background: '/assets/images/backgrounds/ares-city-museum.webp' },
];

// The city view shows the places side by side, from west to east.
export const sectorsFromWest = [...citySectors].sort((a, b) => a.x - b.x);

const locations = new Map(citySectors.map((sector) => [sector.route, sector]));

// An unknown address shows the Citizen Suite, the first sector.
export const sectorAt = (route) => locations.get(route) ?? citySectors[0];

export function bikingTrip(origin, destination) {
  const from = locations.get(origin);
  const to = locations.get(destination);
  if (!from || !to || from === to) return null;

  // Cycling routes use the sector coordinates at 10 meters per unit and 5 m/s.
  const meters = Math.round(Math.hypot(to.x - from.x, to.y - from.y)) * 10;
  return {
    minutes: Math.max(1, Math.round(meters / 5 / 60)),
    distance: meters >= 1000 ? `${Number((meters / 1000).toFixed(1))} km` : `${meters} m`,
  };
}
