'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import IslandRide, { BikeLane } from './IslandRide';
import { BicycleIcon, CheckIcon, CityIcon, LocationIcon, SearchIcon } from './IslandIcons';
import SolClock from './SolClock';
import { useIslandActivity, useIslandPreview } from '../lib/island-content';
import { getFacet, interpretPortfolioQuery } from '../lib/portfolio-search';
import { updatePortfolioCriteria, usePortfolioCriteria } from '../lib/use-portfolio-criteria';

const searchPlaceholder = 'Search projects...';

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

// What the island shows right now. A trip comes first, then the city view, then whatever is happening on the page.
function currentMode({ ride, above, searching, preview, activity }) {
  if (ride) return ride.arrived ? 'arrived' : 'ride';
  if (above) return 'city';
  if (searching) return 'search';
  if (preview) return preview.search === undefined ? 'preview' : 'preview-search';
  return activity ? 'live' : 'rest';
}

/**
 * The clock and the island at the top of every place. The island grows and shrinks to fit what's happening:
 * where someone is, the city view's question, the bike ride, a search, or what they have open on the page.
 * While something is open, "Where to?" splits off into its own button beside the island.
 */
export default function DynamicIsland({ ref, pathname, sector, city, ride, onStepBack, onEndRide }) {
  const onPortfolio = pathname === '/portfolio';
  const criteria = usePortfolioCriteria();
  const preview = useIslandPreview();
  const activity = useIslandActivity();
  const [searchOpen, setSearchOpen] = useState(false);

  const input = useRef(null);
  const safeArea = useRef(null);
  const typing = useRef(false);
  const restoreSearchFocus = useRef(false);

  const mode = currentMode({
    ride, above: city?.zoom === 'above', searching: onPortfolio && searchOpen, preview, activity,
  });
  const searchVisible = mode === 'search';
  const split = mode === 'live' || mode.startsWith('preview');
  const interpreted = searchVisible ? interpretPortfolioQuery(criteria.query) : null;
  const queryLabels = interpreted ? summarizeSearch(interpreted) : [];
  const searchFeedback = queryLabels.join(' · ') || (interpreted?.text ? `Text: “${interpreted.text}”` : '');

  useEffect(() => {
    const stopTyping = () => { typing.current = false; };
    window.addEventListener('popstate', stopTyping);
    return () => window.removeEventListener('popstate', stopTyping);
  }, []);

  useEffect(() => {
    setSearchOpen(false);
    typing.current = false;
  }, [pathname]);

  useLayoutEffect(() => {
    if (searchVisible) input.current?.focus({ preventScroll: true });
    else if (restoreSearchFocus.current) {
      restoreSearchFocus.current = false;
      ref.current.querySelector('.island-search-open')?.focus({ preventScroll: true });
    }
  }, [searchVisible, ref]);

  // Keep a long search summary above the phone's keyboard.
  useLayoutEffect(() => {
    if (!searchVisible) return;
    const viewport = window.visualViewport;
    const island = ref.current;
    const fitViewport = () => {
      const viewportBottom = (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight);
      const inset = parseFloat(getComputedStyle(safeArea.current).paddingBottom);
      const available = viewportBottom - island.getBoundingClientRect().top - inset;
      island.style.setProperty('--island-available-height', `${Math.max(44, available)}px`);
    };
    fitViewport();
    viewport?.addEventListener('resize', fitViewport);
    viewport?.addEventListener('scroll', fitViewport);
    window.addEventListener('resize', fitViewport);
    return () => {
      viewport?.removeEventListener('resize', fitViewport);
      viewport?.removeEventListener('scroll', fitViewport);
      window.removeEventListener('resize', fitViewport);
    };
  }, [searchVisible, ref]);

  useEffect(() => {
    if (!searchVisible) return;
    const dismiss = (event) => {
      if (ref.current.contains(event.target)) return;
      setSearchOpen(false);
      typing.current = false;
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [searchVisible, ref]);

  function closeSearch(restore = false) {
    restoreSearchFocus.current = restore;
    typing.current = false;
    setSearchOpen(false);
  }

  function openSearch() {
    flushSync(() => setSearchOpen(true));
  }

  function handleEscape(event) {
    if (event.key !== 'Escape' || event.defaultPrevented || !searchVisible || event.target.closest('dialog[open]')) return;
    closeSearch(true);
    event.preventDefault();
    event.stopPropagation();
  }

  const searchButton = onPortfolio && (
    <button type="button" className="island-round island-search-open" aria-label="Search Portfolio Archives" onClick={openSearch}>
      <SearchIcon />
    </button>
  );

  const content = {
    rest: () => (
      <BikeLane parked>
        <span className="island-words">
          <strong>{sector.name}</strong>
          <small className="island-wide">{sector.title}</small>
          <small className="island-narrow">You’re here</small>
        </span>
        {searchButton}
        <button type="button" className="island-button" onClick={onStepBack}>Where to?</button>
      </BikeLane>
    ),
    city: () => (
      <BikeLane parked>
        <span className="island-words island-question">
          <small>{city.firstVisit ? 'Welcome to Ares City' : `You’re ${sector.here}`}</small>
          <strong>Where do you want to go?</strong>
        </span>
      </BikeLane>
    ),
    // Pressing the island during a trip skips the rest of it.
    ride: () => (
      <button type="button" className="island-skip" aria-label="Skip the bike ride" onClick={onEndRide}>
        <IslandRide ride={ride} />
      </button>
    ),
    arrived: () => (
      <button type="button" className="island-skip island-row" aria-label="Skip the bike ride" onClick={onEndRide}>
        <span className="island-round island-round--done"><CheckIcon /></span>
        <span className="island-words">
          <strong>You’ve arrived</strong>
          <small>{ride.trip ? `${ride.trip.minutes} min ride · ${ride.trip.distance}` : ride.destination.name}</small>
        </span>
      </button>
    ),
    live: () => (
      <div className="island-row">
        {searchButton || <span className="island-round island-wide"><CityIcon name={activity.icon} /></span>}
        <span className="island-words island-words--long">
          <strong>{activity.title}</strong>
          <small>{activity.detail}</small>
        </span>
        {activity.action && (
          <button type="button" className="island-button" onClick={activity.action.run}>{activity.action.label}</button>
        )}
      </div>
    ),
    preview: () => (
      <div className="island-row">
        <span className="island-round"><LocationIcon /></span>
        <span className="island-words island-words--long"><strong>{preview.title}</strong><small>{preview.detail ?? 'You’re here'}</small></span>
      </div>
    ),
    'preview-search': () => (
      <div className="island-row" inert><SearchField value={preview.search} /></div>
    ),
    search: () => (
      <div className="island-search">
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
    ),
  }[mode];

  return (
    <header className="city-header" data-island={mode} data-search={Boolean(searchButton) || undefined} onKeyDown={handleEscape}>
      <SolClock />
      <div ref={ref} className="city-island" tabIndex={-1}>
        <div key={mode} className="island-layer">{content()}</div>
      </div>
      <button type="button" className="island-split" inert={!split} onClick={onStepBack}>
        <BicycleIcon />
        <span>Where to?</span>
      </button>
      <span className="island-visually-hidden" role="status">
        {ride && (ride.arrived ? `You’ve arrived ${ride.destination.here}`
          : `Cycling to ${ride.destination.name}${ride.trip ? `, ${ride.trip.minutes} minutes, ${ride.trip.distance}` : ''}`)}
      </span>
      <span ref={safeArea} className="island-safe-area" aria-hidden="true" />
    </header>
  );
}
