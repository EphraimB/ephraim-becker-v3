'use client';

import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { bikingTrip, sectorsFromWest } from '../lib/city-navigation';
import { BicycleIcon, LocationIcon } from './IslandIcons';

// Loads the first time someone steps back, so other visits don't download every page.
const PlacePreview = dynamic(() => import('./PlacePreview'), { ssr: false });

// The middle of a place's card, as a part of the window's width.
export const spotOf = (route) => {
  const index = Math.max(0, sectorsFromWest.findIndex((sector) => sector.route === route));
  return (index + 0.5) / sectorsFromWest.length;
};

// The city from above with a preview of each place. styles/global.css moves them, under "THE CITY VIEW".
export function CityGround() {
  return (
    <div className="city-ground" inert>
      <div className="city-land" />
      {sectorsFromWest.map(({ id, route, background }) => (
        <div key={id} className="city-card" style={{ '--spot': spotOf(route) }}>
          <div className="background-canvas" style={{ backgroundImage: `url('${background}')` }} />
          <div className="os-workspace"><PlacePreview id={id} /></div>
        </div>
      ))}
    </div>
  );
}

// The buttons over the cards, with the name, biking time and distance under each one.
export function CityStops({ here, onPick, ref, ...rest }) {
  return (
    <nav ref={ref} className="city-stops" aria-label="Where do you want to go?" tabIndex={-1} {...rest}>
      {sectorsFromWest.map(({ id, route, name, about }) => {
        const trip = bikingTrip(here, route);
        const current = route === here;
        return (
          <button key={id} type="button" className="city-stop" style={{ '--spot': spotOf(route) }}
            aria-current={current ? 'page' : undefined}
            onClick={() => onPick?.(route)}>
            <span className="city-stop-label">
              <strong>{name}</strong>{' '}
              <span className="city-stop-about">{about}</span>{' '}
              {current && <span className="city-stop-trip"><LocationIcon />You’re here</span>}
              {trip && (
                <span className="city-stop-trip">
                  <BicycleIcon />{trip.minutes} min <span className="city-stop-distance">{trip.distance}</span>
                </span>
              )}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export default function CityView({ pathname, city, onPick }) {
  const router = useRouter();
  const stops = useRef(null);
  const above = city.zoom === 'above';

  const leave = useEffectEvent(() => onPick(pathname));

  useLayoutEffect(() => {
    if (above) stops.current.focus({ preventScroll: true });
  }, [above]);

  useEffect(() => sectorsFromWest.forEach(({ route }) => router.prefetch(route)), [router]);

  useEffect(() => {
    if (!above) return;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      leave();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [above]);

  return (
    <>
      <CityGround />
      <CityStops ref={stops} here={city.from} onPick={onPick} inert={!above} />
    </>
  );
}
