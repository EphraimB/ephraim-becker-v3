'use client';

import { usePathname } from 'next/navigation';
import DynamicIsland from './DynamicIsland';

export default function ClientLayoutWrapper({ children }) {
  const pathname = usePathname();

  let bgImage = '/assets/images/backgrounds/citizen-suite.webp';
  let currentTheme = 'suite';
  let hudSectorName = 'Citizen Suite';

  if (pathname === '/portfolio') {
    bgImage = '/assets/images/backgrounds/metropolis-core.webp';
    currentTheme = 'metropolis';
    hudSectorName = 'Portfolio Archives';
  } else if (pathname === '/research' || pathname === '/research/nanobot-pill') {
    bgImage = '/assets/images/backgrounds/research-lab.webp';
    currentTheme = 'quantum';
    if (pathname === '/research/nanobot-pill') {
      hudSectorName = 'Research Lab - BCI Pill';
    } else {
      hudSectorName = 'Research Lab';
    }
  } else if (pathname === '/museum') {
    bgImage = '/assets/images/backgrounds/ares-city-museum.webp';
    currentTheme = 'quantum';
    hudSectorName = 'Ares City Museum';
  }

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
        <DynamicIsland pathname={pathname} sectorName={hudSectorName} />

        <div className="workspace-deck">
          {children}
        </div>
      </div>

    </>
  );
}
