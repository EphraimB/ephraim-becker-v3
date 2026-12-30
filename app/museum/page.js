'use client';

import SectionHeader from '../../components/SectionHeader';
import { MarsFace, useMarsTime } from '../../components/SolClock';
import './styles.css';

const earthTimeFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZoneName: 'short',
});

export default function AresMuseum() {
  const marsTime = useMarsTime();
  const clockFacts = [
    ['Mars year', marsTime?.year],
    ['Sol', marsTime?.sol],
    ['Sol fraction', marsTime && `0.${marsTime.fractionDigits}`],
    ['Total sols', marsTime?.sols.toFixed(1)],
    ['One sol', '1.0275 Earth days'],
    ['Earth time', marsTime && earthTimeFormat.format(marsTime.timestamp)],
  ];

  return (
    <div className="citizen-card-shell museum-shell page-scroll">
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
              I’ve had a lifelong <span className="highlight-cyan">passion for science fiction</span>. It inspires me to push human potential and reimagine technology.
            </p>
            <p>
              So instead of a standard developer portfolio, I built a place you can explore: <span className="highlight-amber">Ares City</span>, a habitat on Mars.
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
              Search engines can’t see inside heavy 3D worlds, which makes those sites hard to find. That’s why Ares City is a <span className="highlight-cyan">2D website built with Next.js</span>, with pages that search engines can read.
            </p>
            <p>
              The realistic backgrounds and the navigation keep it immersive. Moving between pages should feel like <span className="highlight-amber">traveling to another part of the city</span>.
            </p>
          </div>
        </div>

        {/* ROW 1 RIGHT: PLAQUE 3 (RESPONSIVE NAV) */}
        <div className="plaque-card">
          <SectionHeader plain icon="compass" as="h3" eyebrow="Exhibit 3: Spatial transit">
            Ares City Dynamic Island
          </SectionHeader>
          <div className="plaque-body">
            <p>
              I wanted navigation that felt like a sci-fi console and still worked well on a phone. My first plan was a full city map, like Google Maps, but it wouldn’t adapt well to different screens.
            </p>
            <p>
              Now the <span className="highlight-cyan">Dynamic Island</span> at the top shows where you are in the city. The <span className="highlight-amber">“Where to?”</span> signpost beside it lists each destination with its biking time and distance.
            </p>
            <p>
              When I travel, the clock, island and signpost <span className="highlight-cyan">merge into one</span> and I bike across the city inside. The next page opens right away, so the ride never slows it down.
            </p>
          </div>
        </div>

        {/* ROW 2 LEFT: PLAQUE 4 (SOLAR CLOCK) */}
        <div className="plaque-card">
          <SectionHeader plain icon="clock" as="h3" eyebrow="Exhibit 4: Planetary timekeeping">
            Ares City Solar Clock
          </SectionHeader>
          <div className="plaque-body">
            <p>
              A day on Mars is called a sol. It lasts 24 hours, 39 minutes and 35 seconds.
            </p>
            <p>
              This clock shows the <span className="highlight-cyan">Mars year, the sol and how much of the sol has passed</span>. It counts from the start of Mars Year 38, on November 12, 2024.
            </p>

            <div className="museum-clock">
              <div className="museum-clock-face">
                <MarsFace time={marsTime} />
              </div>
              <dl className="museum-clock-facts">
                {clockFacts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value ?? '––'}</dd>
                  </div>
                ))}
              </dl>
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
              I <span className="highlight-cyan">vibe coded</span> Ares City with AI. I directed the work, and AI generated the structure, calculated Mars time and set up the first styles.
            </p>
            <p>
              Then I checked the math, refined the navigation and customized the colors to keep a hand-crafted feel.
            </p>
            <p>
              The slates in the Portfolio Archives show how I made each project: a <span className="highlight-amber">hand</span> means I made it by hand, and a <span className="highlight-cyan">spark</span> means I made it with AI. Some have both.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
