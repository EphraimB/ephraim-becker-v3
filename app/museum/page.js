'use client';

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { citySectors } from '../../lib/city-navigation';
import { previewIsland } from '../../lib/island-content';
import BeforeAresCity from './BeforeAresCity';
import EasterEggs, { SEARCH_EXAMPLE } from './EasterEggs';
import Experiments from './Experiments';
import History from './History';
import HowItWorks from './HowItWorks';
import { wantsLessMotion } from './motion';
import { exhibits, oldViews, stops, stopsOf } from './stops';
import './styles.css';
import './label.css';
import './header.css';
import './how-it-works.css';
import './easter-eggs.css';
import './experiments.css';
import './history.css';
import './before-ares-city.css';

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
        previewIsland({ sector });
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
  const [{ at, furthest }, setVisit] = useState({ at: 0, furthest: 0 });
  // The list of exhibits belongs to the stop it was opened at, so moving on closes it.
  const [listedAt, setListedAt] = useState(null);
  const track = useRef(null);
  const next = useRef(null);
  const toggle = useRef(null);
  const step = useRef(0);

  const stop = stops[at];
  const { scene, exhibit } = stop;
  const following = stops[at + 1];
  const listing = listedAt === at;
  const inside = furthest > 0;
  const [stage, , shown] = useStage(stop, at);
  const visiting = useIslandScene(scene, shown?.place);
  const view = visiting ?? shown?.view ?? stop.view ?? '/museum';
  // The last exhibits have a lot of pictures, so each one loads them when the visitor is a stop away.
  const reached = (name) => furthest >= stops.findIndex((other) => other.scene === name) - 1;

  // The page is a long empty track with one piece for each stop. The piece closest to the top of the window decides
  // which stop shows, so half a piece of scrolling is enough to reach the next one.
  function followScroll() {
    const to = Math.min(stops.length - 1, Math.max(0, Math.round(window.scrollY / step.current)));
    setVisit((now) => (to === now.at ? now : { at: to, furthest: Math.max(now.furthest, to) }));
  }

  function goTo(index) {
    window.scrollTo({ top: index * step.current, behavior: 'instant' });
    followScroll();
  }

  const onScroll = useEffectEvent(followScroll);
  // Turning a phone or resizing the window changes the length of the track, so land on the same stop again.
  const onResize = useEffectEvent(() => {
    const length = track.current.offsetHeight / stops.length;
    if (length === step.current) return;
    step.current = length;
    goTo(at);
  });

  // A layout effect, so the listeners go away together with the page. Otherwise, the scroll to the top of the next page
  // could still reach them once the track is gone.
  useLayoutEffect(() => {
    const scrolled = () => onScroll();
    const resized = () => onResize();

    step.current = track.current.offsetHeight / stops.length;
    scrolled();
    window.addEventListener('scroll', scrolled, { passive: true });
    window.addEventListener('resize', resized);
    return () => {
      window.removeEventListener('scroll', scrolled);
      window.removeEventListener('resize', resized);
    };
  }, []);

  // Escape closes the list and goes back to the button that opened it.
  function closeList(event) {
    if (event.key !== 'Escape' || !listing) return;
    event.preventDefault();
    setListedAt(null);
    toggle.current.focus({ preventScroll: true });
  }

  function goBack() {
    goTo(at - 1);
    if (at === 1) next.current.focus({ preventScroll: true });
  }

  function openExhibit(index) {
    // The list has to be gone before Next can take the focus.
    flushSync(() => setListedAt(null));
    goTo(stops.findIndex((other) => other.exhibit === index));
    next.current.focus({ preventScroll: true });
  }

  return (
    <div className="museum page-scroll" data-scene={scene} data-stage={stage} data-inside={inside || undefined}
      data-whole-page={stop.wholePage}>
      <h1 className="island-visually-hidden">Ares City Museum</h1>

      {/* Everything the stops change on the page. It only illustrates the labels, so nobody needs to reach it. */}
      <div inert>
        {citySectors.map(({ route, background }) => (
          <div key={route} className="museum-view" data-here={route === view || undefined}
            style={{ backgroundImage: route === '/museum' || inside ? `url('${background}')` : undefined }} />
        ))}
        {Object.entries(oldViews).map(([name, background]) => (
          <div key={name} className="museum-view" data-view={name} data-here={name === view || undefined}
            style={{ backgroundImage: reached('ask') ? `url('${background}')` : undefined }} />
        ))}
        <HowItWorks scene={scene} stage={stage} />
        <EasterEggs scene={scene} />
        <Experiments scene={scene} stage={stage} ready={reached('ask')} />
        <History ready={reached('old-hologram')} />
        <BeforeAresCity scene={scene} stage={stage} ready={reached('first-plan')} />
      </div>

      <div ref={track} className="museum-track" aria-hidden="true">
        {stops.map(({ scene: name }) => <i key={name} />)}
      </div>

      <div className="museum-dock">
        <div className="museum-label" onKeyDown={closeList}>
          <div className="museum-place">
            <span>
              {exhibits[exhibit]
                ? `${exhibits[exhibit].name} · ${stopsOf(exhibit).indexOf(stop) + 1} of ${stopsOf(exhibit).length}`
                : `${exhibits.length} exhibits`}
            </span>
            <button ref={toggle} type="button" aria-expanded={listing} onClick={() => setListedAt(listing ? null : at)}>
              {listing ? 'Close' : 'All exhibits'}
            </button>
          </div>

          {listing && (
            <nav className="museum-exhibits" aria-label="Exhibits">
              {exhibits.map(({ name, about }, index) => (
                <button key={name} type="button" aria-current={index === exhibit || undefined} onClick={() => openExhibit(index)}>
                  <strong>{name}</strong> <span>{about}</span>
                </button>
              ))}
            </nav>
          )}

          <div hidden={listing}>
            <div aria-live="polite">
              {stops.map(({ scene: name, title, text }, index) => (
                <section key={name} className="museum-card" data-here={index === at || undefined}>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </section>
              ))}
            </div>
            <div className="museum-steps">
              {at > 0 && <button type="button" className="museum-back" onClick={goBack}>Back</button>}
              <button ref={next} type="button" className="museum-next" onClick={() => goTo((at + 1) % stops.length)}>
                <strong>
                  {at === 0 ? 'Start' : !following ? 'Back to the start' : following.exhibit !== exhibit ? 'Next exhibit' : 'Next'}
                </strong>{' '}
                <span>
                  {!following ? 'Thanks for visiting' : following.exhibit !== exhibit ? exhibits[following.exhibit].name : following.title}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
