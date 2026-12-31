import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { bikingTrip, sectorAt } from './city-navigation';

const visitedKey = 'ares-city-visited';

// In milliseconds. The page opens as soon as it's ready, and the island keeps riding after that.
const ZOOM = 800;
const FADE = 260;
const RIDE = 2600;
const STILL_RIDE = 1200;
const ARRIVED = 1700;

const wantsLessMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Moving around the city: stepping back to see every place, picking one, and riding there.
 *
 * `city` is null while someone is in a place. Otherwise, `city.zoom` is
 *   'above'   while they look at the whole city,
 *   'landing' while the view zooms into `city.focus`, and
 *   'landed'  while its preview fades into the real page.
 * `ride` is the trip the island shows, from the moment a place is picked until `ride.arrived` has been read.
 */
export function useCityTravel(pathname) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [city, setCity] = useState(null);
  const [ride, setRide] = useState(null);
  const lastPathname = useRef(pathname);
  const plannedRoute = useRef(null);

  // The page someone is on becomes a card itself. When they pick another place, its preview takes over right away.
  const stepped = Boolean(city) && (city.zoom === 'above' || city.focus === city.from);

  function startRide(origin, destination) {
    const still = wantsLessMotion();
    setRide({
      destination: sectorAt(destination),
      trip: bikingTrip(origin, destination),
      still,
      duration: still ? STILL_RIDE : RIDE,
      ends: performance.now() + (still ? STILL_RIDE : RIDE),
      arrived: false,
    });
  }

  function stepBack(firstVisit = false) {
    // As a card, the page no longer gives the document its height, so hold on to it to keep the visitor's place.
    document.body.style.minHeight = `${document.documentElement.scrollHeight}px`;
    setRide(null);
    setCity({ zoom: 'above', from: pathname, focus: pathname, scrolled: window.scrollY, firstVisit });
  }

  function goTo(route) {
    setCity((now) => now && { ...now, zoom: 'landing', focus: route, ends: performance.now() + (wantsLessMotion() ? 0 : ZOOM) });
    if (route === pathname) {
      // Staying here can also replace a page that hasn't arrived yet.
      if (pending) startTransition(() => router.replace(pathname + window.location.search));
      plannedRoute.current = null;
      return;
    }
    plannedRoute.current = route;
    startRide(pathname, route);
    startTransition(() => router.push(route));
  }

  const welcome = useEffectEvent(() => {
    let visited = true;
    try {
      visited = window.localStorage.getItem(visitedKey);
      window.localStorage.setItem(visitedKey, '1');
    } catch {}
    // Someone who has already started scrolling is reading, so leave them alone.
    if (!visited && pathname === '/' && window.scrollY === 0) stepBack(true);
  });
  useEffect(() => welcome(), []);

  useLayoutEffect(() => {
    if (!stepped) document.body.style.minHeight = '';
  }, [stepped]);

  useEffect(() => {
    const origin = lastPathname.current;
    const planned = plannedRoute.current === pathname;
    lastPathname.current = pathname;
    plannedRoute.current = null;
    if (origin === pathname || planned) return;
    // The browser's Back and Forward buttons change places without going through goTo().
    setCity(null);
    startRide(origin, pathname);
  }, [pathname]);

  const landing = city?.zoom === 'landing';
  const landed = city?.zoom === 'landed';
  const ends = city?.ends;
  useEffect(() => {
    if (landed) {
      const timer = setTimeout(() => setCity(null), FADE);
      return () => clearTimeout(timer);
    }
    if (!landing || (pending && !stepped)) return;
    const timer = setTimeout(() => setCity(stepped ? null : (now) => now && { ...now, zoom: 'landed' }), Math.max(0, ends - performance.now()));
    return () => clearTimeout(timer);
  }, [landing, landed, ends, stepped, pending]);

  useEffect(() => {
    if (!ride || (pending && !ride.arrived)) return;
    const timer = ride.arrived
      ? setTimeout(() => setRide(null), ARRIVED)
      : setTimeout(() => setRide((now) => now && { ...now, arrived: true }), Math.max(0, ride.ends - performance.now()));
    return () => clearTimeout(timer);
  }, [ride, pending]);

  return { city, stepped, ride, stepBack, goTo, endRide: () => setRide(null) };
}
