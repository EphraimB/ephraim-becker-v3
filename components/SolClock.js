'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { getMarsTime } from '../lib/mars-time.mjs';
import styles from './SolClock.module.css';

const MOTION_DURATION = 420;
const MOTION_EASING = 'cubic-bezier(0.22, 0.75, 0.25, 1)';
const EARTH_AT_REST = 'scale(1)';
const EARTH_ENTERING = 'scale(0.9)';

// Reads the city time every second and re-renders only when the clock face changes.
export function useMarsTime() {
  const [marsTime, setMarsTime] = useState(null);

  useEffect(() => {
    function update() {
      const next = getMarsTime(Date.now());
      setMarsTime((previous) => (
        previous?.year === next.year &&
        previous.sol === next.sol &&
        previous.fractionTicks === next.fractionTicks ? previous : next
      ));
    }

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return marsTime;
}

function PlanetHeading({ children, expanded }) {
  const headingArc = useId();
  const Heading = expanded ? 'h2' : 'span';

  return (
    <Heading className={styles.title}>
      {expanded && <span className={styles.visuallyHidden}>{children}</span>}
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <path id={headingArc} d="M 11 54 A 39 39 0 0 1 89 54" />
        </defs>
        <text textAnchor="middle">
          <textPath href={`#${headingArc}`} startOffset="50%">{children.toUpperCase()}</textPath>
        </text>
      </svg>
    </Heading>
  );
}

export function MarsFace({ time, expanded = false }) {
  const Face = expanded ? 'div' : 'span';

  return (
    <Face className={`${styles.face} ${expanded ? '' : styles.compact}`} aria-hidden={expanded ? undefined : true}>
      <PlanetHeading expanded={expanded}>Ares City Time</PlanetHeading>
      <span className={styles.date}>
        <span className={styles.field}>
          {expanded && <span className={styles.fieldLabel}>Martian year</span>}
          <span className={styles.year}>{time?.year ?? '––'}</span>
        </span>
        <span className={styles.field}>
          {expanded && <span className={styles.fieldLabel}>Current sol</span>}
          <span className={styles.sol}>{time?.sol ?? '––'}</span>
        </span>
      </span>
      <span className={`${styles.field} ${styles.fraction}`}>
        {expanded && <span className={styles.fieldLabel}>Fractional solar time</span>}
        <span>{time?.fractionDigits ?? '––––'}</span>
      </span>
    </Face>
  );
}

function EarthFace({ time }) {
  return (
    <div className={`${styles.face} ${styles.earthFace}`}>
      <img
        className={styles.earthImage}
        src="/assets/images/earth-apollo17-blue-marble.webp"
        width="768"
        height="768"
        alt=""
        draggable={false}
      />
      <PlanetHeading expanded>Earth Local Time</PlanetHeading>
      <time className={styles.earthTime} lang={time?.locale} dir="auto" dateTime={time?.iso}>
        {time ? time.parts.map(({ type, value }, index) => (
          <span key={index} className={type === 'dayPeriod' ? styles.dayPeriod : undefined}>{value}</span>
        )) : '––:––'}
      </time>
      <time className={styles.earthDate} lang={time?.locale} dir="auto" dateTime={time?.iso}>
        {time?.date}
      </time>
    </div>
  );
}

function readEarthTime(timestamp) {
  const locale = navigator.languages;
  const time = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' });
  const date = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' });

  return {
    minute: Math.floor(timestamp / 60_000),
    locale: time.resolvedOptions().locale,
    iso: new Date(timestamp).toISOString(),
    parts: time.formatToParts(timestamp),
    date: date.format(timestamp),
  };
}

function transformBetween(source, destination) {
  const dx = source.left + source.width / 2 - destination.left - destination.width / 2;
  const dy = source.top + source.height / 2 - destination.top - destination.height / 2;
  return `translate(${dx}px, ${dy}px) scale(${source.width / destination.width})`;
}

export default function SolClock() {
  const marsTime = useMarsTime();
  const [earthTime, setEarthTime] = useState(null);
  const trigger = useRef(null);
  const dialog = useRef(null);
  const mars = useRef(null);
  const earth = useRef(null);
  const scrim = useRef(null);
  const closeButton = useRef(null);
  const animations = useRef([]);
  const closing = useRef(false);

  useEffect(() => {
    function update() {
      if (!dialog.current?.open) return;
      const now = Date.now();
      setEarthTime((previous) => (
        previous?.minute === Math.floor(now / 60_000) ? previous : readEarthTime(now)
      ));
    }

    const interval = setInterval(update, 1000);
    return () => {
      clearInterval(interval);
      animations.current.forEach((animation) => animation.cancel());
    };
  }, []);

  function clearMotion() {
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
  }

  function detailElements() {
    return [closeButton.current, ...dialog.current.querySelectorAll(`.${styles.fieldLabel}, .${styles.earthDate}`)];
  }

  function animateClock(previous) {
    const offset = transformBetween(trigger.current.getBoundingClientRect(), mars.current.getBoundingClientRect());
    const options = { duration: MOTION_DURATION, easing: MOTION_EASING, fill: 'both' };
    const globeAnimation = mars.current.animate({ transform: previous ? [previous.mars, offset] : [offset, 'none'] }, options);

    animations.current = [
      globeAnimation,
      scrim.current.animate({ opacity: previous ? [previous.scrim, 0] : [0, 1] }, options),
      earth.current.animate(previous
        ? [previous.earth, { opacity: 0, transform: EARTH_ENTERING, offset: 0.7 }, { opacity: 0, transform: EARTH_ENTERING }]
        : [{ opacity: 0, transform: EARTH_ENTERING }, { opacity: 0, transform: EARTH_ENTERING, offset: 0.18 }, { opacity: 1, transform: EARTH_AT_REST }],
      options),
      ...detailElements().map((element, index) => element.animate(
        previous
          ? [{ opacity: previous.details[index] }, { opacity: 0, offset: 0.55 }, { opacity: 0 }]
          : [{ opacity: 0 }, { opacity: 0, offset: 0.46 }, { opacity: 1 }],
        options,
      )),
    ];

    globeAnimation.onfinish = () => {
      if (previous) finishClosing();
      else clearMotion();
    };
  }

  function finishClosing() {
    dialog.current.close();
    clearMotion();
    closing.current = false;
    trigger.current.focus({ preventScroll: true });
  }

  function openClock() {
    if (dialog.current.open) return;
    setEarthTime(readEarthTime(Date.now()));
    dialog.current.showModal();
    dialog.current.scrollTop = 0;
    closeButton.current.focus({ preventScroll: true });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animateClock();
    }
  }

  function closeClock() {
    if (closing.current) return;
    closing.current = true;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishClosing();
      return;
    }

    // Capture both globes before cancelling motion so dismissal can interrupt entry.
    const earthStyle = getComputedStyle(earth.current);
    const previous = {
      mars: getComputedStyle(mars.current).transform,
      earth: { opacity: earthStyle.opacity, transform: earthStyle.transform },
      scrim: getComputedStyle(scrim.current).opacity,
      details: detailElements().map((element) => getComputedStyle(element).opacity),
    };
    clearMotion();
    animateClock(previous);
  }

  return (
    <div className={styles.clock}>
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        aria-label="Open Ares City Solar Clock"
        aria-describedby="solar-clock-reading"
        aria-haspopup="dialog"
        aria-controls="solar-clock-dialog"
        onClick={openClock}
      >
        <MarsFace time={marsTime} />
      </button>
      <span className={styles.visuallyHidden} id="solar-clock-reading">
        {marsTime && `Martian year ${marsTime.year}, current sol ${marsTime.sol}, fractional solar time ${marsTime.fractionDigits.split('').join(' ')}.`}
      </span>
      <dialog
        ref={dialog}
        id="solar-clock-dialog"
        className={styles.dialog}
        aria-label="Planetary clocks"
        onCancel={(event) => {
          event.preventDefault();
          closeClock();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeClock();
        }}
      >
        <div ref={scrim} className={styles.scrim} aria-hidden="true" />
        <button
          ref={closeButton}
          type="button"
          className={styles.close}
          aria-label="Close planetary clocks"
          onClick={closeClock}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
        <div className={styles.layout}>
          <div className={styles.panel}>
            <div ref={mars} className={styles.globe}>
              <MarsFace time={marsTime} expanded />
            </div>
            <div ref={earth} className={styles.globe}>
              <EarthFace time={earthTime} />
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
