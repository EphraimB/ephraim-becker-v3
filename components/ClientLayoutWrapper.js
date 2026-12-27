'use client';

import { usePathname } from 'next/navigation';
import DynamicIsland from './DynamicIsland';

export default function ClientLayoutWrapper({ children }) {
  const pathname = usePathname();

  let bgImage = '/assets/images/backgrounds/citizen-suite.png';
  let currentTheme = 'suite';
  let hudSectorName = 'Citizen Suite';

  if (pathname === '/portfolio') {
    bgImage = '/assets/images/backgrounds/metropolis-core.png';
    currentTheme = 'metropolis';
    hudSectorName = 'Portfolio Archives';
  } else if (pathname === '/research' || pathname === '/research/nanobot-pill') {
    bgImage = '/assets/images/backgrounds/research-lab.png';
    currentTheme = 'quantum';
    if (pathname === '/research/nanobot-pill') {
      hudSectorName = 'Research Lab - BCI Pill';
    } else {
      hudSectorName = 'Research Lab';
    }
  } else if (pathname === '/museum') {
    bgImage = '/assets/images/backgrounds/ares-city-museum.png';
    currentTheme = 'quantum';
    hudSectorName = 'Ares City Museum';
  } else if (pathname === '/park' || pathname.startsWith('/neurodiversity')) {
    currentTheme = 'biosphere';
    if (pathname === '/park') {
      bgImage = '/assets/images/backgrounds/mars-dome-park.png';
      hudSectorName = 'Ares City Park - Entrance';
    } else {
      if (pathname === '/neurodiversity/sensory-garden') {
        bgImage = '/assets/images/backgrounds/sensory-garden.png';
        hudSectorName = 'Ares City Park - Neurodiversity Lawn - Sensory Garden';
      } else if (pathname === '/neurodiversity/comms-grove') {
        bgImage = '/assets/images/backgrounds/communication-grove.png';
        hudSectorName = 'Ares City Park - Neurodiversity Lawn - Dialogue Bridges';
      } else if (pathname === '/neurodiversity/lexicon-pavilion') {
        bgImage = '/assets/images/backgrounds/mars-dome-park.png';
        hudSectorName = 'Ares City Park - Neurodiversity Lawn - Lexicon Pavilion';
      } else if (pathname === '/neurodiversity/meetup-campfire') {
        bgImage = '/assets/images/backgrounds/neurodiversity-meetup.png';
        hudSectorName = 'Ares City Park - Neurodiversity Lawn - Community Hearth';
      } else {
        bgImage = '/assets/images/backgrounds/neurodiversity-meetup.png';
        hudSectorName = 'Ares City Park - Neurodiversity Lawn - Welcome Plaza';
      }
    }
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
          {/* Natural standing roomscale profile figure */}
          {pathname !== '/portfolio' && pathname !== '/' && pathname !== '/park' && pathname !== '/neurodiversity' && pathname !== '/research' && pathname !== '/research/nanobot-pill' && pathname !== '/museum' && (
            <div className={`roomscale-natural-body page-${currentTheme}`}>
              <img src="/assets/images/profile.png" className="roomscale-natural-img" alt="Ephraim Becker" />
            </div>
          )}

          {children}
        </div>
      </div>

    </>
  );
}
