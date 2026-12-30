'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import NavIconSvg from './NavIconSvg';
import { advanceSpring, mergeOutline, outerShift, ramp } from '../lib/island-merge';
import styles from './IslandRide.module.css';

// Long enough to watch the ride. The page itself never waits for it.
const RIDE_DURATION = 2200;
const STILL_FADE = 0.2;

function Wheel({ x }) {
  return (
    <g className={styles.wheel} style={{ transformOrigin: `${x}px 44.5px` }}>
      <circle cx={x} cy="44.5" r="10.2" stroke="#17151b" strokeWidth="2" />
      <circle cx={x} cy="44.5" r="8.6" stroke="#7ff3ea" strokeWidth="1.1" />
      <path d={`M${x} 36v17M${x - 8.5} 44.5h17M${x - 6} 38.5l12 12M${x + 6} 38.5l-12 12`} stroke="#7ff3ea" strokeWidth=".5" opacity=".6" />
    </g>
  );
}

function Leg({ far = false }) {
  const color = far ? '#34313d' : '#1a181f';
  return (
    <g className={`${styles.thigh} ${far ? styles.far : ''}`} stroke={color} strokeWidth="4">
      <path d="M25 25.5v13" />
      <g className={styles.shin}>
        <path d="M25 38.5v12.6" strokeWidth="3.1" />
        <path className={styles.foot} d="M24.2 52h4.6" stroke={far ? '#8fa9a8' : '#e6f7f4'} strokeWidth="2.3" />
      </g>
    </g>
  );
}

export function Cyclist() {
  return (
    <svg className={styles.cyclist} viewBox="0 0 62 58" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g className={styles.bob}>
        <Leg far />
        <path className={styles.crank} d="M29.5 45.5h-5.2" stroke="#8b8794" strokeWidth="1.3" />
        <Wheel x={14} />
        <Wheel x={48} />
        <g stroke="#ff9f56" strokeWidth="1.9">
          <path d="M14 44.5h15.5l-5-16M14 44.5l11.2-13.6 18-1.4L29.5 45.5" />
          <path d="M42.4 25.6 44 32.5l4 12" />
        </g>
        <path d="M21.2 27.6h6.6M42.4 25.6l.3-2.2 3.4.5" stroke="#17151b" strokeWidth="2.1" />
        <circle cx="29.5" cy="45.5" r="2.4" fill="#17151b" stroke="#c9c4cf" strokeWidth=".8" />
        <path className={styles.crank} d="M29.5 45.5h5.2" stroke="#e9e4ee" strokeWidth="1.4" />
        <Leg />
        <path d="M25.4 24.8 32.6 13" stroke="#24222b" strokeWidth="7.2" />
        <path d="M27 24.8 33.6 14" stroke="#7ff3ea" strokeWidth=".9" />
        <path d="M33.4 13.4 38 20.6l6.6 2.6" stroke="#35323e" strokeWidth="3.2" />
        <path d="M44.2 23.1l.9.3" stroke="#eab38f" strokeWidth="2.6" />
        <circle cx="37" cy="6.9" r="3.7" fill="#eab38f" />
        <path d="M32.4 6.4c0-3.6 2.3-5.6 5.2-5.6 2.7 0 4.6 1.8 4.7 4.5Z" fill="#17151b" stroke="#17151b" strokeWidth=".8" />
        <path d="M34.3 4.2c1.6-1.5 4-1.9 6-1" stroke="#7ff3ea" strokeWidth=".8" />
      </g>
    </svg>
  );
}

// Both layers of scenery repeat every 240 units, so they can loop without a seam.
export function Skyline() {
  return (
    <svg className={styles.skyline} width="960" height="64" viewBox="0 0 960 64" fill="none">
      <defs>
        <g id="island-ride-skyline">
          <path d="M0 64V46l22-15 14 3 13-10h20l12 13 25 9 24-16 15 2 17-9h22l14 12 24 8 18 3v18Z" fill="#4b241d" />
          <g stroke="#f1c8af" strokeWidth="1">
            <path d="M62 64a31 31 0 0 1 62 0Z" fill="#8a4f41" />
            <path d="M93 33v31M66 48h54M78 37c-6 8-8 17-8 27M108 37c6 8 8 17 8 27" opacity=".5" />
            <path d="M176 64a20 20 0 0 1 40 0Z" fill="#8a4f41" />
            <path d="M196 44v20M179 54h34" opacity=".5" />
          </g>
          <path d="M140 64V34l3-9 3 9v30ZM152 64V44h6v20ZM30 64V45h7v19Z" fill="#a5685a" />
        </g>
      </defs>
      {[0, 240, 480, 720].map((x) => <use key={x} href="#island-ride-skyline" x={x} />)}
    </svg>
  );
}

export function Lane() {
  return (
    <svg className={styles.lane} width="960" height="34" viewBox="0 0 960 34" fill="none">
      <defs>
        <g id="island-ride-lane">
          <path d="M0 21h240v13H0Z" fill="#23685a" />
          <path d="M0 21h240" stroke="#7ff3ea" strokeWidth="1" opacity=".75" />
          <path d="M6 28h22M66 28h22M126 28h22M186 28h22" stroke="#d6fff6" strokeWidth="1.6" />
          <g stroke="#4f9d6c" strokeWidth="1.7" strokeLinecap="round">
            <path d="M44 21c0-5-3-8-6-9M44 21c0-6 1-9 4-12M44 21c1-4 4-6 8-6" />
            <path d="M164 21c0-4-3-6-6-7M164 21c0-6 2-8 4-10M164 21c1-3 3-5 7-5" />
          </g>
          <path d="M108 21V3h6" stroke="#f1c8af" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="115.5" cy="4" r="1.7" fill="#d6fff6" />
        </g>
      </defs>
      {[0, 240, 480, 720].map((x) => <use key={x} href="#island-ride-lane" x={x} />)}
    </svg>
  );
}

/**
 * The trip between two sectors. The clock, island and signpost merge into one capsule, a cyclist
 * rides across the city inside it, and the capsule splits into the three pieces again.
 * It lives in the layout that every sector shares, so the new page appears without waiting for it.
 *
 * `skip` is a ref. Setting it to true ends the ride early.
 */
export default function IslandRide({ ride, arrived, skip, onEnd }) {
  const outline = useRef(null);
  const path = useRef(null);
  const scene = useRef(null);
  const spring = useRef({ position: 0, velocity: 0 });
  const latest = useRef(null);

  useLayoutEffect(() => {
    latest.current = { arrived, onEnd };
  });

  // Fade the header's own pieces and restore them however the ride ends.
  useEffect(() => {
    const header = outline.current.parentElement;
    return () => {
      header.style.removeProperty('--island-shift');
      header.style.removeProperty('--island-content');
    };
  }, []);

  useLayoutEffect(() => {
    const header = outline.current.parentElement;
    const started = performance.now();
    let previous = started;
    let frame;

    function draw() {
      const { position } = spring.current;
      const width = header.clientWidth;
      const height = header.clientHeight;
      const gap = parseFloat(getComputedStyle(header).columnGap) || 0;

      if (ride.still) {
        path.current.setAttribute('d', mergeOutline(width, height, gap, 1));
        outline.current.style.opacity = position;
        scene.current.style.opacity = position;
        header.style.setProperty('--island-content', 1 - position);
        return;
      }
      path.current.setAttribute('d', mergeOutline(width, height, gap, position));
      scene.current.style.opacity = ramp(position, 0.5, 0.95);
      header.style.setProperty('--island-shift', `${outerShift(gap, position).toFixed(2)}px`);
      header.style.setProperty('--island-content', (1 - ramp(position, 0.02, 0.35)).toFixed(3));
    }

    function tick(now) {
      const seconds = Math.max(0, now - previous) / 1000;
      previous = now;
      const done = skip.current || (latest.current.arrived && now - started >= RIDE_DURATION);
      const target = done ? 0 : 1;

      if (ride.still) {
        const step = seconds / STILL_FADE;
        const { position } = spring.current;
        spring.current = { position: done ? Math.max(0, position - step) : Math.min(1, position + step), velocity: 0 };
      } else {
        spring.current = advanceSpring(spring.current, target, seconds);
      }
      draw();

      if (done && spring.current.position === 0 && spring.current.velocity === 0) latest.current.onEnd();
      else frame = requestAnimationFrame(tick);
    }

    draw();
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ride, skip]);

  const { destination, trip } = ride;

  return (
    <>
      <svg ref={outline} className={styles.outline} aria-hidden="true">
        <path ref={path} />
      </svg>
      <div ref={scene} className={styles.scene} aria-hidden="true">
        <Skyline />
        <Lane />
        <Cyclist />
        <div className={styles.sign}>
          <small>Cycling to</small>
          <strong>{destination.title}</strong>
          {trip && <small>{trip.distance} · {trip.duration}</small>}
        </div>
        <span className={styles.destination}><NavIconSvg type={destination.icon} /></span>
      </div>
    </>
  );
}
