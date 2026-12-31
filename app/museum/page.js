'use client';

import { useEffect, useEffectEvent, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { citySectors } from '../../lib/city-navigation';
import { previewIsland, useLiveActivity } from '../../lib/island-content';
import BeforeAresCity from './BeforeAresCity';
import EasterEggs, { SEARCH_EXAMPLE } from './EasterEggs';
import Experiments from './Experiments';
import History from './History';
import HowItWorks from './HowItWorks';
import { wantsLessMotion } from './motion';
import { exhibits, oldViews, stops } from './stops';
import './styles.css';
import './header.css';
import './how-it-works.css';
import './easter-eggs.css';
import './experiments.css';
import './history.css';
import './before-ares-city.css';

// A stop counts as seen once someone stays this long. Stops they scroll past sooner are remembered as skipped.
const SEEN_AFTER = 700;
// The next stop begins once it's this far up the window.
const READING_LINE = 0.3;

const entrance = { at: 0, furthest: 0, moved: false, seen: new Set(), skipped: new Set() };

function visit(state, action) {
  if (action.type === 'see') {
    return state.seen.has(action.stop) ? state : { ...state, seen: new Set(state.seen).add(action.stop) };
  }

  const { to, jumped, moved } = action;
  if (to === state.at) return moved && !state.moved ? { ...state, moved } : state;
  const skipped = new Set(state.skipped);
  if (!jumped) {
    for (let stop = state.at; stop < to; stop++) if (!state.seen.has(stop)) skipped.add(stop);
  }
  skipped.delete(to);
  return { ...state, at: to, furthest: Math.max(state.furthest, to), moved: state.moved || moved, skipped };
}

function useStage({ stages, repeat }, at) {
  const [progress, setProgress] = useState({ at, step: 0 });

  useEffect(() => {
    if (!stages) return;
    const repeats = repeat && !wantsLessMotion();
    let timers;
    const play = () => {
      timers = stages.map(([, start], step) => setTimeout(() => setProgress({ at, step }), start));
      if (repeats) timers.push(setTimeout(play, repeat));
    };
    play();
    return () => timers.forEach(clearTimeout);
  }, [at, stages, repeat]);

  return stages?.[progress.at === at ? progress.step : 0] ?? [];
}

// Changes the real Dynamic Island for the stops about it and at old places. Returns the sector being shown, if any.
function useIslandScene(scene, place) {
  const [visiting, setVisiting] = useState(null);

  useEffect(() => {
    let timer;
    const still = wantsLessMotion();

    if (scene === 'island' && !still) {
      // Start from the museum, where the visitor is, and go around the city.
      const home = citySectors.findIndex(({ route }) => route === '/museum');
      let steps = 0;
      timer = setInterval(() => {
        steps++;
        const sector = citySectors[(home + steps) % citySectors.length];
        previewIsland({ title: sector.name, detail: sector.title });
        setVisiting(sector.route);
      }, 2400);
    } else if (scene === 'search') {
      let letters = still ? SEARCH_EXAMPLE.length : 0;
      previewIsland({ search: SEARCH_EXAMPLE.slice(0, letters) });
      if (!still) {
        timer = setInterval(() => {
          letters++;
          previewIsland({ search: SEARCH_EXAMPLE.slice(0, letters) });
          if (letters === SEARCH_EXAMPLE.length) clearInterval(timer);
        }, 65);
      }
    } else if (place) {
      previewIsland({ title: place });
    }

    return () => {
      clearInterval(timer);
      previewIsland(null);
      setVisiting(null);
    };
  }, [scene, place]);

  return visiting;
}

export default function AresMuseum() {
  const [{ at, furthest, moved, seen, skipped }, dispatch] = useReducer(visit, entrance);
  const track = useRef(null);
  const next = useRef(null);
  const tabs = useRef(null);
  const jumping = useRef(false);

  const stop = stops[at];
  const { scene, exhibit } = stop;
  const following = stops[at + 1];
  const [stage, , shown] = useStage(stop, at);
  const visiting = useIslandScene(scene, shown?.place);
  const view = visiting ?? shown?.view ?? stop.view ?? '/museum';
  // The last exhibits have a lot of pictures, so each one loads them when the visitor is a stop away.
  const reached = (name) => furthest >= stops.findIndex((other) => other.scene === name) - 1;

  // The page is a long empty track. How far it has scrolled decides which stop shows.
  function followScroll() {
    const { top, height } = track.current.getBoundingClientRect();
    const spot = Math.max(0, (window.innerHeight * READING_LINE - top) / (height / stops.length));
    next.current.style.setProperty('--toward-next', (spot % 1).toFixed(3));
    dispatch({
      type: 'arrive',
      to: Math.min(stops.length - 1, Math.floor(spot)),
      moved: window.scrollY > 8,
      jumped: jumping.current,
    });
    jumping.current = false;
  }

  function goTo(index, { jumped = false } = {}) {
    const { top, height } = track.current.getBoundingClientRect();
    const start = window.scrollY + top + (index + 0.1) * (height / stops.length) - window.innerHeight * READING_LINE;
    jumping.current = jumped;
    window.scrollTo({ top: index ? start : 0, behavior: 'instant' });
    followScroll();
  }

  const onScroll = useEffectEvent(followScroll);
  // Turning a phone changes the length of the track, so land on the same stop again.
  const onTurn = useEffectEvent(() => goTo(at, { jumped: true }));

  // A layout effect, so the listeners go away together with the page. Otherwise, the scroll to the top of the next page
  // could still reach them once the track is gone.
  useLayoutEffect(() => {
    let width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== width && window.scrollY > 8) onTurn();
      else onScroll();
      width = window.innerWidth;
    };
    const scrolled = () => onScroll();

    scrolled();
    window.addEventListener('scroll', scrolled, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', scrolled);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => dispatch({ type: 'see', stop: at }), SEEN_AFTER);
    return () => clearTimeout(timer);
  }, [at]);

  // On a phone, the exhibits don't all fit, so the row slides to keep the current one in the middle.
  useEffect(() => {
    const row = tabs.current;
    const { offsetLeft, offsetWidth } = row.children[exhibit];
    row.scrollTo({
      left: offsetLeft - (row.clientWidth - offsetWidth) / 2,
      behavior: wantsLessMotion() ? 'instant' : 'smooth',
    });
  }, [exhibit]);

  // If nobody moves for a while, the next label lifts to show there's more.
  useEffect(() => {
    if (wantsLessMotion()) return;
    let timer;
    const lift = () => {
      next.current.animate(
        { translate: ['0 0', '0 -16px', '0 0', '0 -8px', '0 0'] },
        { duration: 1100, easing: 'ease-in-out' },
      );
      timer = setTimeout(lift, 8000);
    };
    timer = setTimeout(lift, moved ? 9000 : 3500);
    return () => clearTimeout(timer);
  }, [at, moved]);

  function goBack() {
    goTo(at - 1);
    if (at === 1) next.current.focus({ preventScroll: true });
  }

  function goForward() {
    dispatch({ type: 'see', stop: at });
    goTo((at + 1) % stops.length);
  }

  useLiveActivity({
    title: stop.title,
    detail: `Stop ${at + 1} of ${stops.length}`,
    icon: 'nav_museum',
    action: { label: following ? 'Next' : 'Restart', run: goForward },
  });

  return (
    <div className="museum page-scroll" data-scene={scene} data-stage={stage} data-moved={moved || undefined}
      data-whole-page={stop.wholePage}>
      <h1 className="island-visually-hidden">Ares City Museum</h1>

      {/* Everything the stops change on the page. It only illustrates the labels, so nobody needs to reach it. */}
      <div inert>
        {citySectors.map(({ route, background }) => (
          <div key={route} className="museum-view" data-here={route === view || undefined}
            style={{ backgroundImage: route === '/museum' || moved ? `url('${background}')` : undefined }} />
        ))}
        {Object.entries(oldViews).map(([name, background]) => (
          <div key={name} className="museum-view" data-view={name} data-here={name === view || undefined}
            style={{ backgroundImage: reached('ask') ? `url('${background}')` : undefined }} />
        ))}
        <HowItWorks scene={scene} stage={stage} />
        <EasterEggs scene={scene} />
        <Experiments scene={scene} stage={stage} ready={reached('ask')} />
        <History />
        <BeforeAresCity scene={scene} stage={stage} ready={reached('first-plan')} />
      </div>

      <div ref={track} className="museum-track" style={{ '--stops': stops.length }} aria-hidden="true" />

      <div className="museum-dock">
        <button type="button" className="museum-back" data-skipped={skipped.has(at - 1) || undefined}
          disabled={at === 0} onClick={goBack}>
          {at > 0 && <><span>{skipped.has(at - 1) ? 'You skipped:' : 'Back:'}</span> {stops[at - 1].title}</>}
        </button>

        <div className="museum-label">
          <nav ref={tabs} className="museum-exhibits" aria-label="Exhibits"
            data-first={exhibit === 0 || undefined} data-last={exhibit === exhibits.length - 1 || undefined}>
            {exhibits.map((name, index) => (
              <button key={name} type="button" aria-current={index === exhibit || undefined}
                onClick={() => goTo(stops.findIndex((other) => other.exhibit === index), { jumped: true })}>
                {name}
                <span className="museum-marks" aria-hidden="true">
                  {stops.map((other, number) => other.exhibit === index && (
                    <i key={other.scene} data-seen={seen.has(number) || undefined} data-here={number === at || undefined} />
                  ))}
                </span>
              </button>
            ))}
          </nav>
          <div aria-live="polite">
            {stops.map(({ scene: name, title, text }, index) => (
              <section key={name} className="museum-card" data-here={index === at || undefined}>
                <h2>{title}</h2>
                <p>{text}</p>
              </section>
            ))}
          </div>
        </div>

        <button ref={next} type="button" className="museum-next" onClick={goForward}>
          <strong>
            {!following ? 'Back to the start'
              : !moved ? 'Scroll or press for next'
                : following.exhibit !== exhibit ? <><span>Next exhibit:</span> {exhibits[following.exhibit]}</>
                  : <><span>Next:</span> {following.title}</>}
          </strong>
          <small aria-hidden="true">
            {following ? `${moved ? '' : `${following.title}. `}${following.text}` : 'That’s the whole museum. Thanks for visiting.'}
          </small>
        </button>
      </div>
    </div>
  );
}
