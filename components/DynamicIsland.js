'use client';

import { useRef, useState } from 'react';
import NavIconSvg from './NavIconSvg';
import SolClock from './SolClock';

export default function DynamicIsland({ sectorName, mapOpen, onMapOpen }) {
  const [expanded, setExpanded] = useState(false);
  const toggleRef = useRef(null);

  function handleKeyDown(event) {
    if (event.key === 'Escape' && expanded) {
      event.preventDefault();
      setExpanded(false);
      toggleRef.current.focus();
    }
  }

  return (
    <header className="city-header">
      <div
        className="city-island"
        data-expanded={expanded}
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
        }}
      >
        <div className="city-island-controls">
          <button
            ref={toggleRef}
            type="button"
            className="city-island-toggle"
            aria-expanded={expanded}
            aria-controls="city-island-details"
            onClick={() => setExpanded(!expanded)}
          >
            <span className="city-island-icon" aria-hidden="true"><NavIconSvg type="pin" /></span>
            <span className="city-island-sector">{sectorName}</span>
            <span className="city-island-chevron" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="city-island-map"
            aria-label="Open tactical map"
            aria-haspopup="dialog"
            aria-controls="tactical-map"
            aria-expanded={mapOpen}
            title="Tactical map"
            onClick={(event) => {
              setExpanded(false);
              onMapOpen(event);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15" />
            </svg>
          </button>
        </div>
        <div className="city-island-panel" id="city-island-details" inert={!expanded}>
          <div className="city-island-panel-clip">
            <div className="city-island-details">
              <span>Current location</span>
              <strong>{sectorName}</strong>
            </div>
          </div>
        </div>
      </div>
      <SolClock />
    </header>
  );
}
