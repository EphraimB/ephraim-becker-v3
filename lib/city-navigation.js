export const citySectors = [
  { id: 'suite', route: '/', title: 'Citizen Suite', x: 0, y: 0, icon: 'suite',
    background: '/assets/images/backgrounds/citizen-suite.webp' },
  { id: 'portfolio', route: '/portfolio', title: 'Portfolio Archives', x: -449, y: -30, icon: 'portfolio',
    background: '/assets/images/backgrounds/metropolis-core.webp' },
  { id: 'museum', route: '/museum', title: 'Ares City Museum', x: 180, y: 80, icon: 'museum',
    background: '/assets/images/backgrounds/ares-city-museum.webp' },
];

const locations = new Map(citySectors.map((sector) => [sector.route, sector]));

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
