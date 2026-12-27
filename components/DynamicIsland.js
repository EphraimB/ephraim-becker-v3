'use client';

import { useEffect, useLayoutEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import NavIconSvg from './NavIconSvg';
import SolClock from './SolClock';
import { citySectors, cyclingEstimate, searchCity } from '../lib/city-navigation';
import { emptyCriteria, filterProjects, getFacet, interpretPortfolioQuery, normalize, writeCriteria } from '../lib/portfolio-search';
import { updatePortfolioCriteria, usePortfolioCriteria } from '../lib/use-portfolio-criteria';

const shortcutLabels = { suite: 'Citizen Suite', portfolio: 'Portfolio', research: 'Research Lab', museum: 'Museum' };

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="5.5" />
      <path d="m15 15 4 4" />
    </svg>
  );
}

function BicycleIcon({ animated = false }) {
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
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2.3" fill="#84e4f4" stroke="none" />
    </svg>
  );
}

const searchExamples = [
  'Search Ares City…',
  'Show all projects from 2024…',
  'Find my React projects…',
  'Show finished projects…',
  'Projects using Blender…',
  'Explore the Research Lab…',
];

function SearchField({ input, value, onChange, onKeyDown }) {
  const [focused, setFocused] = useState(false);
  const [example, setExample] = useState(0);

  useEffect(() => {
    if (focused || value) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer;
    const updateRotation = () => {
      window.clearInterval(timer);
      if (motion.matches) setExample(0);
      else timer = window.setInterval(() => setExample((index) => (index + 1) % searchExamples.length), 6500);
    };
    updateRotation();
    motion.addEventListener('change', updateRotation);
    return () => {
      window.clearInterval(timer);
      motion.removeEventListener('change', updateRotation);
    };
  }, [focused, value]);

  return (
    <div className="island-search-field">
      <SearchIcon />
      <div className="island-search-entry">
        <input ref={input} type="search" aria-label="Search city and portfolio"
          placeholder={focused ? searchExamples[0] : undefined} value={value}
          onChange={onChange} onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
        {!focused && !value && (
          <span key={example} className="island-search-example" aria-hidden="true">{searchExamples[example]}</span>
        )}
      </div>
    </div>
  );
}

function summarizeSearch(criteria, interpreted) {
  const { facets, unfinished, years, sort, text } = interpreted;
  const labels = [...new Set([...criteria.facets, ...facets])].map((id) => {
    const { type, label } = getFacet(id);
    return `${type}: ${label}`;
  });
  if (unfinished) labels.push('Status: Unfinished');
  for (const [from, to] of years) labels.push(from === to ? `Year: ${from}` : `Years: ${from}–${to}`);
  if (criteria.from) labels.push(`From ${criteria.from}`);
  if (criteria.to) labels.push(`Through ${criteria.to}`);
  const order = sort ?? (criteria.sort === 'oldest' ? 'oldest' : null);
  if (order) labels.push(order === 'oldest' ? 'Oldest first' : 'Newest first');
  if (labels.length && text) labels.push(`Text: “${text}”`);
  return labels;
}

export default function DynamicIsland({ pathname, sectorName }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const criteria = usePortfolioCriteria();
  const typing = useRef(false);
  const [target, setTarget] = useState(null);
  const [pending, startTransition] = useTransition();
  const island = useRef(null);
  const toggle = useRef(null);
  const input = useRef(null);
  const restoreFocus = useRef(false);

  const cycling = pending && target && target.route !== pathname;
  const onPortfolio = pathname === '/portfolio';
  const hasQuery = Boolean(normalize(criteria.query));
  const hasRefinements = criteria.facets.length > 0 || criteria.from || criteria.to || criteria.sort === 'oldest';
  const interpreted = expanded ? interpretPortfolioQuery(criteria.query) : null;
  const queryLabels = interpreted ? summarizeSearch(criteria, interpreted) : [];
  const cityQuery = criteria.query.replace(/^\s*(?:explore|visit|go to|take me to)\s+(?:the\s+)?/i, '');
  const cityMatches = expanded && normalize(cityQuery) ? searchCity(cityQuery, pathname) : [];
  const matchingRoutes = new Set(cityMatches.map(({ route }) => route));
  const secondary = cityMatches.find(({ route, href }) => href && !citySectors.some((sector) => sector.route === route));
  const mapOnly = !cityMatches.some(({ href }) => href) ? cityMatches[0] : null;
  const projectCount = interpreted && (hasQuery || hasRefinements) ? filterProjects(criteria, interpreted).length : 0;
  const portfolioIntent = interpreted && (interpreted.projectIntent || queryLabels.length > 0 || !cityMatches.length && projectCount > 0);
  const showArchiveAction = !onPortfolio && portfolioIntent;
  const searchFeedback = queryLabels.join(' · ') ||
    (onPortfolio && interpreted?.text ? `Text: “${interpreted.text}”` : '');
  const noMatches = hasQuery && !cityMatches.length && !projectCount;
  const canClear = Boolean(criteria.query || hasRefinements);
  const showFeedback = expanded && (canClear || showArchiveAction || secondary || mapOnly);

  useEffect(() => {
    setExpanded(false);
    typing.current = false;
  }, [pathname]);

  useEffect(() => {
    const stopTyping = () => {
      typing.current = false;
    };
    window.addEventListener('popstate', stopTyping);
    return () => window.removeEventListener('popstate', stopTyping);
  }, []);

  useLayoutEffect(() => {
    if (expanded) input.current?.focus({ preventScroll: true });
    else if (restoreFocus.current) {
      restoreFocus.current = false;
      toggle.current?.focus({ preventScroll: true });
    }
  }, [expanded]);

  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event) => {
      if (!island.current?.contains(event.target)) {
        setExpanded(false);
        typing.current = false;
      }
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [expanded]);

  function closeNavigation() {
    restoreFocus.current = true;
    setExpanded(false);
    typing.current = false;
  }

  function navigate(destination) {
    closeNavigation();
    if (destination.route === pathname && destination.kind !== 'project') {
      // Override an earlier pending route if the visitor reselects the current page.
      if (pending) startTransition(() => router.replace(pathname + window.location.search));
      setTarget(null);
      return;
    }

    setTarget(destination);
    startTransition(() => router.push(destination.href));
  }

  function changeCriteria(next) {
    updatePortfolioCriteria(next);
    typing.current = false;
    input.current?.focus({ preventScroll: true });
  }

  function openMatchingProjects() {
    const params = new URLSearchParams();
    writeCriteria(params, criteria);
    navigate({ title: 'Portfolio Archives', route: '/portfolio', href: `/portfolio?${params}` });
  }

  function handleSearchKey(event) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing || !hasQuery) return;
    event.preventDefault();
    const city = cityMatches.find(({ href }) => href);
    const exactCity = city && city.name === normalize(cityQuery);
    if (city && (exactCity || !portfolioIntent)) navigate(city);
    else if (showArchiveAction) openMatchingProjects();
  }

  return (
    <header className="city-header">
      <div ref={island} className="city-island" data-expanded={expanded}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && expanded) {
            event.preventDefault();
            event.stopPropagation();
            closeNavigation();
          }
        }}>
        <div className="city-island-top">
          <button ref={toggle} type="button" className="city-island-toggle"
            tabIndex={expanded ? -1 : 0}
            aria-expanded={expanded} aria-controls={expanded ? "city-island-inline" : undefined}
            aria-label={cycling ? `Cycling to ${target.title}. Open navigation` : `Open navigation. Current location: ${sectorName}`}
            onClick={() => setExpanded(true)}>
            <span className="city-island-icon" title={cycling ? undefined : 'Current location'}>
              {cycling ? <BicycleIcon animated /> : <LocationIcon />}
            </span>
            <span className="city-island-location">
              <span className="city-island-sector">{cycling ? `Cycling to ${target.title}` : sectorName}</span>
              {!cycling && <small>Current location</small>}
            </span>
            {!cycling && <span className="city-island-search-cue"><SearchIcon /></span>}
          </button>
          {expanded && (
            <div className="island-search-row" id="city-island-inline">
              <SearchField input={input} value={criteria.query} onKeyDown={handleSearchKey}
                onChange={(event) => {
                  updatePortfolioCriteria({ ...criteria, query: event.target.value }, typing.current);
                  typing.current = true;
                }} />
              <nav className="island-shortcuts" aria-label="Primary navigation">
                {citySectors.map(({ id, route, title, icon }) => {
                  const estimate = cyclingEstimate(pathname, route);
                  return (
                    <button key={route} type="button" className="island-shortcut"
                      aria-label={title} aria-current={pathname === route ? 'page' : undefined}
                      aria-description={[
                        matchingRoutes.has(route) && 'Matches your search',
                        estimate && `Estimated cycling: ${estimate.duration}, ${estimate.distance}`,
                      ].filter(Boolean).join('. ') || undefined}
                      data-matches={matchingRoutes.has(route) || undefined}
                      onClick={() => navigate({ title, route, href: route })}>
                      <span className="island-shortcut-label" aria-hidden="true">
                        <span className="city-island-icon"><NavIconSvg type={icon} /></span>{shortcutLabels[id]}
                      </span>
                      {estimate && <small className="island-estimate" aria-hidden="true"><BicycleIcon />{estimate.duration} · {estimate.distance}</small>}
                    </button>
                  );
                })}
              </nav>
              <button type="button" aria-label="Close navigation" className="island-close" onClick={closeNavigation}>×</button>
            </div>
          )}
        </div>
        {showFeedback && (
          <div className="island-query-feedback">
            <div className="island-query-summary">
              {showArchiveAction && (
                <button type="button" onClick={openMatchingProjects}
                  aria-label={`Open Portfolio Archives with ${projectCount} matching projects`}>Open Archives · {projectCount}</button>
              )}
              {secondary && <button type="button" onClick={() => navigate(secondary)}>{secondary.title}</button>}
              {mapOnly && <span>{mapOnly.title} · Map only</span>}
              {(searchFeedback || noMatches) && (
                <span role="status">{[searchFeedback, noMatches && 'No matches'].filter(Boolean).join(' · ')}</span>
              )}
            </div>
            {canClear && (
              <button type="button" aria-label="Clear search and filters" onClick={() => changeCriteria(emptyCriteria)}>Clear</button>
            )}
          </div>
        )}
        <span className="island-visually-hidden" role="status">{cycling ? `Cycling to ${target.title}` : ''}</span>
      </div>
      <SolClock />
    </header>
  );
}
