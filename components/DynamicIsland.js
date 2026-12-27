'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import NavIconSvg from './NavIconSvg';
import SolClock from './SolClock';
import { cyclingEstimate, searchCity } from '../lib/city-navigation';
import { completionYears, emptyCriteria, filterProjects, getFacet, normalize, suggestedFacets, writeCriteria } from '../lib/portfolio-search';
import { updatePortfolioCriteria, usePortfolioCriteria } from '../lib/use-portfolio-criteria';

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

function ProjectRefinements({ criteria, matches, onChange }) {
  const suggestions = suggestedFacets(matches, criteria.facets);
  const visible = ['Category', 'Technology', 'Tag', 'Development', 'Status']
    .map((type) => suggestions.find((facet) => facet.type === type)).filter(Boolean).slice(0, 4);
  const remaining = suggestions.filter((facet) => !visible.includes(facet));
  const active = criteria.facets.map(getFacet);
  const differentiated = criteria.from || criteria.to || criteria.sort === 'oldest';
  const add = (id) => onChange({ ...criteria, facets: [...criteria.facets, id] });

  const chip = ({ id, label, type, count }) => (
    <button key={id} type="button" className="island-chip" onClick={() => add(id)}
      aria-label={`Filter by ${type.toLowerCase()}: ${label}, ${count} matching projects`} title={type}>{label}</button>
  );

  return (
    <section className="island-refinements" aria-label="Refine portfolio projects">
      {(active.length > 0 || criteria.query || differentiated) && (
        <div className="island-facets">
          {active.map(({ id, label }) => (
            <button key={id} type="button" className="island-chip island-chip-active"
              aria-label={`Remove filter ${label}`} onClick={() => onChange({ ...criteria, facets: criteria.facets.filter((facet) => facet !== id) })}>
              {label} <span aria-hidden="true">×</span>
            </button>
          ))}
          {[
            ['from', criteria.from && `From ${criteria.from}`, null],
            ['to', criteria.to && `Through ${criteria.to}`, null],
            ['sort', criteria.sort === 'oldest' && 'Oldest first', 'newest'],
          ].filter(([, label]) => label).map(([key, label, reset]) => (
            <button key={key} type="button" className="island-chip island-chip-active"
              aria-label={`Remove ${label}`} onClick={() => onChange({ ...criteria, [key]: reset })}>
              {label} <span aria-hidden="true">×</span>
            </button>
          ))}
          <button type="button" className="island-chip" onClick={() => onChange(emptyCriteria)}>Clear all</button>
        </div>
      )}
      {visible.length > 0 && (
        <div className="island-facets" aria-label="Suggested filters">{visible.map(chip)}</div>
      )}
      {(matches.length > 0 || differentiated) && (
        <details className="island-more-filters">
          <summary>More filters and sorting</summary>
          {remaining.length > 0 && <div className="island-facets">{remaining.map(chip)}</div>}
          <div className="island-filter-fields">
            <label>From year
              <select value={criteria.from ?? ''} onChange={(event) => {
                const from = Number(event.target.value) || null;
                onChange({ ...criteria, from, to: criteria.to && from > criteria.to ? from : criteria.to });
              }}>
                <option value="">Any</option>
                {completionYears.map((year) => <option key={year}>{year}</option>)}
              </select>
            </label>
            <label>Through year
              <select value={criteria.to ?? ''} onChange={(event) => {
                const to = Number(event.target.value) || null;
                onChange({ ...criteria, to, from: to && criteria.from > to ? to : criteria.from });
              }}>
                <option value="">Any</option>
                {completionYears.map((year) => <option key={year}>{year}</option>)}
              </select>
            </label>
            <label>Order
              <select value={criteria.sort} onChange={(event) => onChange({ ...criteria, sort: event.target.value })}>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </label>
          </div>
        </details>
      )}
    </section>
  );
}

export default function DynamicIsland({ pathname, sectorName }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const criteria = usePortfolioCriteria();
  const typing = useRef(false);
  const [highlighted, setHighlighted] = useState(-1);
  const [target, setTarget] = useState(null);
  const [pending, startTransition] = useTransition();
  const island = useRef(null);
  const toggle = useRef(null);
  const input = useRef(null);

  const cycling = pending && target && target.route !== pathname;
  const onPortfolio = pathname === '/portfolio';
  const hasQuery = Boolean(normalize(criteria.query));
  const hasRefinements = criteria.facets.length > 0 || criteria.from || criteria.to || criteria.sort === 'oldest';
  const showProjects = hasQuery || hasRefinements;
  const matchedProjects = expanded && (onPortfolio || showProjects) ? filterProjects(criteria) : [];
  const groups = expanded ? [
    { kind: 'city', label: 'City destinations', items: searchCity(criteria.query, pathname) },
    { kind: 'project', label: 'Portfolio projects', items: !onPortfolio && showProjects
      ? [...matchedProjects].sort((a, b) => Number(b.name.includes(normalize(criteria.query))) - Number(a.name.includes(normalize(criteria.query))))
        .map(({ project }) => ({
          kind: 'project', title: project.title, id: `project-${project.id}`, icon: 'portfolio', route: '/portfolio',
          href: `/portfolio?project=${encodeURIComponent(project.id)}`,
        })) : [] },
  ] : [];
  const options = groups.flatMap(({ items }) => items).filter(({ href }) => href);
  const focused = options[highlighted];

  useEffect(() => {
    setExpanded(false);
    typing.current = false;
    setHighlighted(-1);
  }, [pathname]);

  useEffect(() => {
    const stopTyping = () => {
      typing.current = false;
      setHighlighted(-1);
    };
    window.addEventListener('popstate', stopTyping);
    return () => window.removeEventListener('popstate', stopTyping);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    input.current?.focus({ preventScroll: true });
    const dismiss = (event) => {
      if (!island.current?.contains(event.target)) {
        setExpanded(false);
        setHighlighted(-1);
        typing.current = false;
      }
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [expanded]);

  useEffect(() => {
    if (focused) document.getElementById(`island-result-${focused.id}`)?.scrollIntoView({ block: 'nearest' });
  }, [focused?.id]);

  function closeNavigation() {
    setExpanded(false);
    typing.current = false;
    setHighlighted(-1);
    toggle.current?.focus({ preventScroll: true });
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
    setHighlighted(-1);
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
    if (event.nativeEvent.isComposing || !options.length) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      if (focused || !onPortfolio || !hasQuery) navigate(focused ?? options[0]);
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      setHighlighted((index) => index < 0 && delta < 0
        ? options.length - 1 : (index + delta + options.length) % options.length);
    }
  }

  const refinements = expanded && (onPortfolio || showProjects) && (
    <>
      <ProjectRefinements criteria={criteria} matches={matchedProjects} onChange={changeCriteria} />
      {!onPortfolio && matchedProjects.length > 0 && (
        <button type="button" className="island-chip island-view-projects" onClick={openMatchingProjects}>View matching projects</button>
      )}
    </>
  );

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
            tabIndex={expanded ? -1 : 0} aria-expanded={expanded} aria-controls="city-island-results"
            aria-label={cycling ? `Cycling to ${target.title}. Open navigation` : `Open navigation. Current location: ${sectorName}`}
            onClick={() => setExpanded(true)}>
            <span className="city-island-icon" title={cycling ? undefined : 'Current location'}>
              {cycling ? <BicycleIcon animated /> : <LocationIcon />}
            </span>
            <span className="city-island-sector">{cycling ? `Cycling to ${target.title}` : sectorName}</span>
            {!cycling && <span className="city-island-search-cue"><SearchIcon /></span>}
          </button>
          {expanded && (
            <div className="island-search-row">
              <SearchIcon />
              <input ref={input} type="search" role="combobox" aria-label="Search city and portfolio"
                aria-expanded="true" aria-controls="city-island-results" aria-autocomplete="list"
                aria-activedescendant={focused ? `island-result-${focused.id}` : undefined}
                placeholder="Search Ares City" value={criteria.query}
                onChange={(event) => {
                  updatePortfolioCriteria({ ...criteria, query: event.target.value }, typing.current);
                  typing.current = true;
                  setHighlighted(-1);
                }}
                onKeyDown={handleSearchKey} />
              <button type="button" aria-label="Close navigation" className="island-close" onClick={closeNavigation}>×</button>
            </div>
          )}
        </div>
        <div className="city-island-panel" inert={!expanded}>
          <div className="city-island-panel-clip">
            <div className="city-island-details">
              {onPortfolio && refinements}
              <div id="city-island-results" role="listbox" aria-label="Navigation destinations">
              {groups.filter(({ items }) => items.length).map(({ kind, label, items }) => (
                <div key={kind} role="group" aria-label={label} className="island-result-group">
                  {criteria.query.trim() && <div aria-hidden="true" className="island-group-label">{label}</div>}
                  {items.map((item) => {
                    const estimate = item.kind === 'city' && item.href ? cyclingEstimate(pathname, item.route) : null;
                    const current = item.kind === 'city' && item.route === pathname;
                    return (
                      <div key={item.id} id={`island-result-${item.id}`} role="option"
                        aria-selected={item.id === focused?.id} aria-current={current ? 'page' : undefined}
                        aria-disabled={!item.href || undefined} className="island-result"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => { if (item.href) navigate(item); }}>
                        <span className="city-island-icon" aria-hidden="true"><NavIconSvg type={item.icon} /></span>
                        <span className="island-result-text">
                          {item.title}
                          {estimate && <small className="island-estimate"><BicycleIcon /><span className="island-visually-hidden">Estimated cycling: </span>{estimate.duration} · {estimate.distance}</small>}
                        </span>
                        {current && <small>Current</small>}
                        {!item.href && <small>Map only</small>}
                      </div>
                    );
                  })}
                </div>
              ))}
              </div>
              {!onPortfolio && refinements}
              {expanded && (!onPortfolio || !matchedProjects.length) && !groups.some(({ items }) => items.length) && <p role="status" className="island-empty">No results found.</p>}
            </div>
          </div>
        </div>
        <span className="island-visually-hidden" role="status">{cycling ? `Cycling to ${target.title}` : ''}</span>
      </div>
      <SolClock />
    </header>
  );
}
