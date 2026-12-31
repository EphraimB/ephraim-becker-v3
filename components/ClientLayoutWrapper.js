'use client';

import { useRef } from 'react';
import { usePathname } from 'next/navigation';
import CityView, { spotOf } from './CityView';
import DynamicIsland from './DynamicIsland';
import { sectorAt, sectorsFromWest } from '../lib/city-navigation';
import { useCityTravel } from '../lib/use-city-travel';

const themes = { suite: 'suite', portfolio: 'metropolis', museum: 'quantum' };

export default function ClientLayoutWrapper({ children }) {
  const pathname = usePathname();
  const island = useRef(null);
  const { city, stepped, ride, stepBack, goTo, endRide } = useCityTravel(pathname);

  const sector = sectorAt(pathname);
  const bgImage = sector.background;
  const currentTheme = themes[sector.id];

  function pick(route) {
    goTo(route);
    // The picked button is about to go away, so focus moves to the island, which stays.
    island.current.focus({ preventScroll: true });
  }

  return (
    <div className="city" data-zoom={city?.zoom} style={{
      '--places': sectorsFromWest.length,
      '--focus': spotOf(city?.focus),
      '--scrolled': `${city?.scrolled ?? 0}px`,
    }}>
      {/* The place someone is in. Stepping back turns it into one of the cards in the city view. */}
      <div className={stepped ? 'city-card city-card--here' : undefined} style={{ '--spot': spotOf(city?.from) }}
        inert={Boolean(city)}>
        {/* Full-Screen Immersive Penthouse Background */}
        <div
          className="background-canvas"
          key={bgImage}
          style={{ backgroundImage: `url('${bgImage}')` }}
        ></div>

        {/* Underlays */}
        <div className="city-matrix-underlay" key={`underlay-${currentTheme}`}></div>
        <div className="hud-scanline"></div>

        <div className="os-workspace" data-theme={currentTheme}>
          <div className="workspace-deck">
            {children}
          </div>
        </div>
      </div>

      {city && <CityView pathname={pathname} city={city} onPick={pick} />}

      <DynamicIsland ref={island} pathname={pathname} sector={sector} city={city} ride={ride}
        onStepBack={() => stepBack()} onEndRide={endRide} />
    </div>
  );
}
