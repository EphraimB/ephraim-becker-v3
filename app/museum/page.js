'use client';

import { useState, useEffect } from 'react';
import SectionHeader from '../../components/SectionHeader';
import { getMarsTime } from '../../lib/mars-time.mjs';
import './styles.css';

export default function AresMuseum() {
  const [isMounted, setIsMounted] = useState(false);

  // Live Telemetry Clock States
  const [clockData, setClockData] = useState({
    utcTime: '',
    totalSols: 0,
    marsYear: 38,
    currentSol: 0,
    decimalStr: '0000',
    solFraction: 0,
  });

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Update Live Telemetry Clock
  useEffect(() => {
    if (!isMounted) return;

    function updateTelemetry() {
      const now = new Date();
      const mars = getMarsTime(now.getTime());

      setClockData({
        utcTime: now.toUTCString(),
        totalSols: mars.sols,
        marsYear: mars.year,
        currentSol: mars.sol,
        decimalStr: mars.fractionDigits,
        solFraction: mars.solFraction,
      });
    }

    updateTelemetry();
    const interval = setInterval(updateTelemetry, 100);
    return () => clearInterval(interval);
  }, [isMounted]);

  return (
    <div className="citizen-card-shell museum-shell custom-scroll">
      {/* Walking Transit Sweeper Overlays */}
      <div className="walking-motion-overlay museum-walking-overlay"></div>

      {/* Immersive Header Panel */}
      <div className="museum-header">
        <SectionHeader plain icon="museum">Ares City Museum of Web Engineering</SectionHeader>
      </div>

      {/* 3x2 Grid Container (Symmetrical 6-Card Layout) */}
      <div className="museum-grid-container">
        
        {/* ROW 1 LEFT: PLAQUE 1 (SCI-FI INSPIRATION) */}
        <div className="plaque-card">
          <SectionHeader plain icon="rocket" as="h3" eyebrow="Exhibit 1: The sci-fi inspiration">
            The Sci-Fi Passion & Ares Outpost
          </SectionHeader>
          <div className="plaque-body">
            <p>
              The journey to building this digital outpost began with a lifelong <span className="highlight-cyan">passion for science fiction</span>. Sci-fi inspires me to push human potential and reimagine technology.
            </p>
            <p>
              Choosing a Martian habitat theme for this website was a natural evolution of this passion, transforming a standard developer portfolio into an ambient simulation of <span className="highlight-amber">Ares City</span>.
            </p>
          </div>
        </div>

        {/* ROW 1 CENTER: PLAQUE 2 (SEO & 2D WEB) */}
        <div className="plaque-card">
          <SectionHeader plain icon="search" as="h3" eyebrow="Exhibit 2: Structural foundation">
            Traditional 2D Web & SEO Pathways
          </SectionHeader>
          <div className="plaque-body">
            <p>
              Immersive spaces often suffer from a discoverability crisis since heavy 3D canvases are <span className="highlight-cyan">invisible to search engine crawlers (SEOs)</span>. To solve this, this site is a <span className="highlight-amber">native Next.js 2D HTML5 application</span>, allowing search spiders to index archives directly.
            </p>
            <p>
              Immersion is preserved through <span className="highlight-cyan">realistic background environments</span> and a location-shifting navigation system, making page transitions feel like traveling to <span className="highlight-amber">new physical sectors</span>.
            </p>
          </div>
        </div>

        {/* ROW 1 RIGHT: PLAQUE 3 (RESPONSIVE NAV) */}
        <div className="plaque-card">
          <SectionHeader plain icon="compass" as="h3" eyebrow="Exhibit 3: Spatial transit">
            Responsive Tactical Navigation
          </SectionHeader>
          <div className="plaque-body">
            <p>
              Designing a navigation system that aligns with a sci-fi OS console theme while remaining responsive on mobile datapads was a major UX bottleneck.
            </p>
            <p>
              Initially, the plan was to build a fully responsive city map like Google Maps, but it wouldn't respond well. I found the perfect compromise with a <span className="highlight-cyan">locator tab and a slide-out, list-based map drawer</span> that kept the transit distance metrics intact.
            </p>
          </div>
        </div>

        {/* ROW 2 LEFT: PLAQUE 4 (SOLAR CLOCK & COMPACT WIDGET) */}
        <div className="plaque-card">
          <SectionHeader plain icon="clock" as="h3" eyebrow="Exhibit 4: Planetary timekeeping">
            Ares City Solar Clock
          </SectionHeader>
          <div className="plaque-body">
            <p>
              Martian Sols last 24h 39m 35s. The clock tracks Clancy Martian Year 38 (epoch start Nov 12, 2024), formatted as: <span className="highlight-cyan">Mars Year / Sol / Decimal Sol fraction</span>.
            </p>
            
            {/* Compact Telemetry Clock Widget */}
            <div className="clock-widget-container">
              <div className="clock-readout-main">
                {clockData.marsYear} / {clockData.currentSol} / {clockData.decimalStr}
              </div>

              <div className="telemetry-grid">
                <div className="telemetry-row">
                  <span className="telemetry-label">UTC Ref:</span>
                  <span className="telemetry-value">{clockData.utcTime.substring(5, 22)}</span>
                </div>

                <div className="telemetry-row">
                  <span className="telemetry-label">Total Sols:</span>
                  <span className="telemetry-value">{clockData.totalSols.toFixed(3)}</span>
                </div>

                <div className="telemetry-row">
                  <span className="telemetry-label">Ratio:</span>
                  <span className="telemetry-constant">1.0275 Days/Sol</span>
                </div>

                <div className="telemetry-row">
                  <span className="telemetry-label">Sol Fraction:</span>
                  <span className="telemetry-value">{clockData.solFraction.toFixed(4)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 2 CENTER: PLAQUE 5 (AI PARTNERSHIP) */}
        <div className="plaque-card">
          <SectionHeader plain icon="spark" as="h3" eyebrow="Exhibit 5: Co-creation">
            AI Partnership & "Vibe Coding"
          </SectionHeader>
          <div className="plaque-body">
            <p>
              This interface is the result of human-directed, AI-accelerated vibe coding. AI generated the structural frameworks, calculated the Martian epoch Sol constant delta, and plotted the initial CSS layout tokens.
            </p>
            <p>
              The citizen then audited the mathematical logic, refined the responsive map drawers, and customized the theme accents, preserving hand-crafted precision.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
