'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, useTransition } from 'react';
import { flushSync } from 'react-dom';
import { useRouter } from 'next/navigation';
import IslandRide from './IslandRide';
import NavIconSvg from './NavIconSvg';
import SolClock from './SolClock';
import { citySectors, cyclingEstimate } from '../lib/city-navigation';
import { useIslandPreview } from '../lib/island-preview';
import { getFacet, interpretPortfolioQuery } from '../lib/portfolio-search';
import { updatePortfolioCriteria, usePortfolioCriteria } from '../lib/use-portfolio-criteria';

const tipKey = 'ares-destination-tip-dismissed';
const searchPlaceholder = 'Search projects...';

function SignpostIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 1.4v21.2M8.7 22.6h6.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5.2 2.9h13.3L21.6 5l-3.1 2.1H5.2ZM18.8 8.8H5.5L2.4 10.9 5.5 13h13.3ZM5.2 14.7h13.3l3.1 2.1-3.1 2.1H5.2Z"
        fill="currentColor" stroke="var(--city-hud-bg)" strokeWidth="1.1" strokeLinejoin="round" paintOrder="stroke" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55"
      strokeLinecap="round" aria-hidden="true">
      <path d="m7 7 10 10M17 7 7 17" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="5.5" />
      <path d="m15 15 4 4" />
    </svg>
  );
}

export function BicycleIcon({ animated = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" aria-hidden="true">
      <g className={animated ? "island-bike-wheel" : undefined}>
        <circle cx="5" cy="17" r="3.8" />
        <path d="M5 13.2v7.6" opacity=".55" />
      </g>
      <g className={animated ? "island-bike-wheel" : undefined}>
        <circle cx="19" cy="17" r="3.8" />
        <path d="M19 13.2v7.6" opacity=".55" />
      </g>
      <path d="m5 17 4.8-7 3 7H5m7.8 0 3.1-7H9.8m9.2 7-3.4-11H19M8 8h3" />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 9a6 6 0 1 0-12 0c0 4.5 6 10 6 10s6-5.5 6-10Z" />
      <circle cx="12" cy="9" r="2" />
    </svg>
  );
}

function SearchField({ input, value, onChange }) {
  return (
    <div className="island-search-field">
      <SearchIcon />
      <div className="island-search-entry">
        <input ref={input} type="search" aria-label="Search Portfolio Archives"
          placeholder={searchPlaceholder} value={value} onChange={onChange} readOnly={!onChange} />
        <span className="island-search-placeholder" aria-hidden="true">{searchPlaceholder}</span>
      </div>
    </div>
  );
}

function summarizeSearch({ facets, unfinished, years, sort, text }) {
  const labels = facets.map((id) => {
    const { type, label } = getFacet(id);
    return type === 'Development' ? label : `${type}: ${label}`;
  });
  if (unfinished) labels.push('Status: Unfinished');
  for (const [from, to] of years) labels.push(from === to ? `Year: ${from}` : `Years: ${from}–${to}`);
  if (sort) labels.push(sort === 'oldest' ? 'Oldest first' : 'Newest first');
  if (labels.length && text) labels.push(`Text: “${text}”`);
  return labels;
}

export function bikingTrip(origin, destination) {
  const estimate = cyclingEstimate(origin, destination);
  return estimate && {
    distance: estimate.distance,
    duration: estimate.duration.replace(/(\d+)m\b/g, '$1 min').replace(/(\d+)s\b/g, '$1 sec'),
  };
}

function planRide(origin, destination) {
  return {
    destination,
    trip: bikingTrip(origin, destination.route),
    still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
}

export default function DynamicIsland({ pathname, sectorName }) {
  const router = useRouter();
  const pickerId = useId();
  const onPortfolio = pathname === '/portfolio';
  const criteria = usePortfolioCriteria();
  const preview = useIslandPreview();
  const [searchOpen, setSearchOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [tipVisible, setTipVisible] = useState(false);
  const [target, setTarget] = useState(null);
  const [ride, setRide] = useState(null);
  const [pending, startTransition] = useTransition();

  const island = useRef(null);
  const searchTrigger = useRef(null);
  const input = useRef(null);
  const directions = useRef(null);
  const directionsTrigger = useRef(null);
  const picker = useRef(null);
  const safeArea = useRef(null);
  const typing = useRef(false);
  const restoreSearchFocus = useRef(false);
  const lastPathname = useRef(pathname);
  const plannedRoute = useRef(null);
  const skipRide = useRef(false);

  // The island itself shows the trip only if the ride was ended before the page arrived.
  const cycling = pending && target && !ride && target.route !== pathname;
  const travelingTo = ride?.destination ?? (cycling ? target : null);
  const trip = ride ? ride.trip : cycling ? bikingTrip(pathname, target.route) : null;
  const locationName = cycling ? `Cycling to ${target.title}` : sectorName;
  const searchVisible = onPortfolio && searchOpen;
  const interpreted = searchVisible ? interpretPortfolioQuery(criteria.query) : null;
  const queryLabels = interpreted ? summarizeSearch(interpreted) : [];
  const searchFeedback = queryLabels.join(' · ') || (interpreted?.text ? `Text: “${interpreted.text}”` : '');

  useEffect(() => {
    try {
      setTipVisible(!window.localStorage.getItem(tipKey));
    } catch {
      setTipVisible(true);
    }
    const stopTyping = () => { typing.current = false; };
    window.addEventListener('popstate', stopTyping);
    return () => window.removeEventListener('popstate', stopTyping);
  }, []);

  useEffect(() => {
    setSearchOpen(false);
    setPickerOpen(false);
    typing.current = false;

    const origin = lastPathname.current;
    const planned = plannedRoute.current === pathname;
    lastPathname.current = pathname;
    plannedRoute.current = null;
    if (origin === pathname || planned) return;

    // The browser's Back and Forward buttons change sectors without going through navigate().
    const destination = citySectors.find(({ route }) => route === pathname);
    if (!destination) return;
    skipRide.current = false;
    setRide(planRide(origin, destination));
  }, [pathname]);

  useLayoutEffect(() => {
    if (searchVisible) input.current?.focus({ preventScroll: true });
    else if (restoreSearchFocus.current) {
      restoreSearchFocus.current = false;
      searchTrigger.current?.focus({ preventScroll: true });
    }
  }, [searchVisible]);

  const overlayVisible = pickerOpen || tipVisible;
  useLayoutEffect(() => {
    if (!overlayVisible && !searchVisible) return;
    const viewport = window.visualViewport;
    const fitViewport = () => {
      const viewportLeft = viewport?.offsetLeft ?? 0;
      const viewportWidth = viewport?.width ?? window.innerWidth;
      const viewportBottom = (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight);
      const inset = getComputedStyle(safeArea.current);
      if (overlayVisible) {
        const minLeft = viewportLeft + parseFloat(inset.paddingLeft);
        const maxRight = viewportLeft + viewportWidth - parseFloat(inset.paddingRight);
        // The button moves during a ride, but the space it sits in doesn't.
        const anchor = directions.current.getBoundingClientRect();
        const center = anchor.left + anchor.width / 2;
        const centeredWidth = 2 * Math.min(center - minLeft, maxRight - center);
        const width = Math.min(246, maxRight - minLeft, Math.max(204, centeredWidth));
        const left = Math.max(minLeft, Math.min(center - width / 2, maxRight - width));
        const available = viewportBottom - anchor.bottom - 6 - parseFloat(inset.paddingBottom);
        const style = directions.current.style;
        style.setProperty('--picker-left', `${left - anchor.left}px`);
        style.setProperty('--picker-width', `${Math.max(0, width)}px`);
        style.setProperty('--picker-origin', `${center - left}px`);
        style.setProperty('--picker-available', `${Math.max(0, available)}px`);
      }
      if (searchVisible) {
        const available = viewportBottom - island.current.getBoundingClientRect().top - parseFloat(inset.paddingBottom);
        island.current.style.setProperty('--island-available-height', `${Math.max(44, available)}px`);
      }
    };
    fitViewport();
    viewport?.addEventListener('resize', fitViewport);
    viewport?.addEventListener('scroll', fitViewport);
    window.addEventListener('resize', fitViewport);
    window.addEventListener('scroll', fitViewport, { passive: true });
    return () => {
      viewport?.removeEventListener('resize', fitViewport);
      viewport?.removeEventListener('scroll', fitViewport);
      window.removeEventListener('resize', fitViewport);
      window.removeEventListener('scroll', fitViewport);
    };
  }, [overlayVisible, searchVisible]);

  useLayoutEffect(() => {
    if (!pickerOpen) return;
    const panel = picker.current;
    panel.scrollTop = 0;
    const firstStop = panel.querySelector('[aria-current="page"]') ?? panel.querySelector('.island-shortcut');
    firstStop?.focus({ preventScroll: true });
    if (firstStop) {
      const overflow = firstStop.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom;
      if (overflow > 0) panel.scrollTop += overflow + 6;
    }
  }, [pickerOpen]);

  useEffect(() => {
    if (!searchVisible && !pickerOpen) return;
    const dismiss = (event) => {
      const target = event.target;
      if (pickerOpen && !directions.current.contains(target)) setPickerOpen(false);
      if (searchVisible && !island.current.contains(target) && !directions.current.contains(target)) {
        setSearchOpen(false);
        typing.current = false;
      }
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [searchVisible, pickerOpen]);

  function dismissTip() {
    if (!tipVisible) return;
    setTipVisible(false);
    try {
      window.localStorage.setItem(tipKey, '1');
    } catch {}
  }

  function closeSearch(restore = false) {
    restoreSearchFocus.current = restore;
    typing.current = false;
    setSearchOpen(false);
  }

  function closePicker(restore = false) {
    setPickerOpen(false);
    if (restore) directionsTrigger.current?.focus({ preventScroll: true });
  }

  function openSearch() {
    closePicker();
    dismissTip();
    flushSync(() => setSearchOpen(true));
  }

  function togglePicker() {
    if (pickerOpen) {
      closePicker(true);
      return;
    }
    closeSearch();
    dismissTip();
    setPickerOpen(true);
  }

  function navigate(destination) {
    closePicker(true);
    if (destination.route === pathname) {
      // Reselecting the current sector can also supersede a pending route.
      if (pending) startTransition(() => router.replace(pathname + window.location.search));
      setTarget(null);
      plannedRoute.current = null;
      return;
    }
    setTarget(destination);
    plannedRoute.current = destination.route;
    skipRide.current = false;
    setRide(planRide(pathname, destination));
    startTransition(() => router.push(destination.route));
  }

  // Using anything in the header ends the ride and brings the controls back.
  // This runs before the button's own handler, so choosing a destination can still start a new ride.
  function endRide() {
    skipRide.current = true;
  }

  function handleEscape(event) {
    if (event.key !== 'Escape' || event.defaultPrevented || event.target.closest('dialog[open]')) return;
    if (pickerOpen) closePicker(true);
    else if (searchVisible) closeSearch(true);
    else if (tipVisible && directions.current.contains(event.target)) {
      dismissTip();
      directionsTrigger.current?.focus({ preventScroll: true });
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <header className="city-header" data-ride={ride ? (ride.still ? 'still' : 'merge') : undefined}
      onClickCapture={endRide} onKeyDownCapture={endRide} onKeyDown={handleEscape}>
      <SolClock />
      <div ref={island} className="city-island" data-expanded={searchVisible}>
        {searchVisible ? (
          <div className="island-navigation">
            <div className="island-search-row">
              <SearchField input={input} value={criteria.query}
                onChange={(event) => {
                  // A new search looks through the whole rack, not only the open shelf.
                  updatePortfolioCriteria({ query: event.target.value }, typing.current);
                  typing.current = true;
                }} />
              <button type="button" aria-label="Close search" className="island-close" onClick={() => closeSearch(true)}>×</button>
            </div>
            {criteria.query && (
              <div className="island-query-feedback">
                <div className="island-query-summary">
                  {searchFeedback && <span role="status">{searchFeedback}</span>}
                </div>
                <button type="button" aria-label="Clear search" onClick={() => {
                  updatePortfolioCriteria({});
                  typing.current = false;
                  input.current?.focus({ preventScroll: true });
                }}>Clear</button>
              </div>
            )}
          </div>
        ) : preview?.search !== undefined ? (
          <div className="island-navigation" inert>
            <div className="island-search-row"><SearchField value={preview.search} /></div>
          </div>
        ) : (
          <div className="city-island-top">
            <span className="city-island-icon" aria-hidden="true">
              {cycling ? <BicycleIcon animated /> : <LocationIcon />}
            </span>
            <span className="city-island-location">
              <span className="city-island-sector" data-cycling={cycling || undefined}>
                {cycling ? target.title : preview?.title ?? sectorName}
              </span>
              <small>{cycling ? 'Cycling to' : 'Current location'}</small>
            </span>
            {onPortfolio && (
              <button ref={searchTrigger} type="button" className="city-island-toggle"
                aria-label={`${locationName}. Search Portfolio Archives`} aria-expanded={false}
                onClick={openSearch}>
                <SearchIcon />
              </button>
            )}
          </div>
        )}
        <span className="island-visually-hidden" role="status">
          {travelingTo ? `Cycling to ${travelingTo.title}${trip ? `, estimated ${trip.duration}, ${trip.distance}` : ''}` : ''}
        </span>
      </div>
      <div ref={directions} className="island-directions">
        <button ref={directionsTrigger} type="button" className="island-directions-button"
          aria-expanded={pickerOpen} aria-controls={pickerId} onClick={togglePicker}>
          <SignpostIcon />
          <span>Where to?</span>
        </button>
        <nav ref={picker} className="island-picker" id={pickerId} aria-label="Choose a destination"
          data-open={pickerOpen || undefined} inert={!pickerOpen}>
          <div className="island-picker-header">
            <strong>Where to?</strong>
            <button type="button" className="island-picker-close" aria-label="Close destination picker" onClick={() => closePicker(true)}>
              <CloseIcon />
            </button>
          </div>
          <div className="island-shortcuts">
            {citySectors.map((destination) => {
              const { route, title, icon } = destination;
              const current = route === pathname;
              const estimate = bikingTrip(pathname, route);
              return (
                <button key={route} type="button" className="island-shortcut" aria-label={title}
                  aria-current={current ? 'page' : undefined}
                  aria-description={current ? 'Current location' : estimate ? `Biking estimate: ${estimate.duration}, ${estimate.distance}` : undefined}
                  onClick={() => navigate(destination)}>
                  <span className="city-island-icon"><NavIconSvg type={icon} /></span>
                  <span>{title}</span>
                  {current ? <small className="island-current">Current location</small> : estimate && (
                    <small className="island-estimate">
                      <span><BicycleIcon />Biking</span>
                      <span>{estimate.duration} · {estimate.distance}</span>
                    </small>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
        {tipVisible && (
          <aside className="island-tip" aria-label="Navigation tip">
            <span>Follow the signpost to explore Ares City.</span>
            <button type="button" className="island-picker-close" aria-label="Dismiss navigation tip" onClick={() => {
              dismissTip();
              directionsTrigger.current?.focus({ preventScroll: true });
            }}>
              <CloseIcon />
            </button>
          </aside>
        )}
      </div>
      {ride && (
        <IslandRide ride={ride} arrived={!pending && ride.destination.route === pathname}
          skip={skipRide} onEnd={() => setRide(null)} />
      )}
      <span ref={safeArea} className="island-safe-area" aria-hidden="true" />
    </header>
  );
}
