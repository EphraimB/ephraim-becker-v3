'use client';

import { usePathname } from 'next/navigation';
import DynamicIsland from './DynamicIsland';
import { citySectors } from '../lib/city-navigation';

const themes = { suite: 'suite', portfolio: 'metropolis', museum: 'quantum' };

export default function ClientLayoutWrapper({ children }) {
  const pathname = usePathname();

  // An unknown address shows the Citizen Suite, the first sector.
  const sector = citySectors.find(({ route }) => route === pathname) ?? citySectors[0];
  const bgImage = sector.background;
  const currentTheme = themes[sector.id];

  return (
    <>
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
        <DynamicIsland pathname={pathname} sectorName={sector.title} />

        <div className="workspace-deck">
          {children}
        </div>
      </div>

    </>
  );
}
