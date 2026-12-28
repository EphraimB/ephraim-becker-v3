'use client';

import { useId, useRef, useState } from 'react';
import { completionYears, getFacet, NO_COMPLETION_DATE, normalize, projectIndex } from '../../lib/portfolio-search';
import { clearPortfolioFilters, updatePortfolioFilters } from '../../lib/use-portfolio-criteria';

const facetFrequency = new Map();
for (const { facets } of projectIndex) {
  for (const id of new Set(facets)) facetFrequency.set(id, (facetFrequency.get(id) ?? 0) + 1);
}
const facets = [...facetFrequency.keys()].map(getFacet);
const compactLimits = { Category: 2, Technology: 6 };
const groups = ['Category', 'Technology', 'Status'].map((label) => ({
  label,
  options: facets.filter((facet) => facet.type === label).sort((a, b) =>
    (compactLimits[label] ? facetFrequency.get(b.id) - facetFrequency.get(a.id) : 0) ||
    a.label.localeCompare(b.label)
  ),
}));
const firstYear = completionYears[0];
const lastYear = completionYears.at(-1);

function completionFilterCount({ years, from, to }) {
  const dated = from !== null || to !== null || years.some((year) => year !== NO_COMPLETION_DATE);
  return Number(dated) + Number(years.includes(NO_COMPLETION_DATE));
}

export function archiveFilterCount(criteria) {
  return criteria.facets.length + completionFilterCount(criteria);
}

function toggle(values, value) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function FilterSection({ label, count, children }) {
  const id = useId();
  const [expanded, setExpanded] = useState(label === 'Category' || count > 0);

  return (
    <section className="archive-filter-section">
      <button type="button" className="archive-filter-heading" aria-expanded={expanded}
        aria-controls={id} onClick={() => setExpanded(!expanded)}>
        <span>{label}</span>
        <span className="archive-filter-badge" aria-label={`${count} selected`}>{count}</span>
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <div className="archive-filter-fold" id={id} data-expanded={expanded} inert={!expanded}>
        <div className="archive-filter-content">{children}</div>
      </div>
    </section>
  );
}

function FilterChoice({ selected, onClick, children }) {
  return (
    <button type="button" className="archive-filter-choice" aria-pressed={selected} onClick={onClick}>
      <svg viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden="true">
        <path d="m2.5 6 2.2 2.2 4.8-4.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span>{children}</span>
    </button>
  );
}

function FilterChoices({ id, label, options, selected, onToggle }) {
  return (
    <div className="archive-filter-options" id={id} role="group" aria-label={label}>
      {options.map((option) => (
        <FilterChoice key={option.id} selected={selected.includes(option.id)} onClick={() => onToggle(option.id)}>
          {option.label}
        </FilterChoice>
      ))}
    </div>
  );
}

function RankedChoices({ label, options, selected, onToggle }) {
  const id = useId();
  const [search, setSearch] = useState('');
  const [browse, setBrowse] = useState(false);
  const toggleButton = useRef(null);
  const term = normalize(search);
  const limit = compactLimits[label];
  const frequent = options.slice(0, limit);
  const remaining = options.slice(limit);
  const pinned = remaining.filter(({ id }) => selected.includes(id));
  const hiddenCount = remaining.length - pinned.length;
  const visible = term
    ? options.filter(({ label }) => normalize(label).includes(term))
    : browse ? frequent : [...frequent, ...pinned];

  const renderChoice = ({ id, label: optionLabel }) => (
    <FilterChoice key={id} selected={selected.includes(id)} onClick={(event) => {
      if (!browse && !term && pinned.some((option) => option.id === id)) {
        const fallback = toggleButton.current ?? event.currentTarget.parentElement.querySelector('button');
        fallback?.focus({ preventScroll: true });
      }
      onToggle(id);
    }}>
      {optionLabel}
    </FilterChoice>
  );

  return (
    <>
      {label === 'Technology' && (
        <input type="search" className="archive-filter-search" aria-label="Search technologies"
          placeholder="Search technologies…" value={search} onChange={(event) => setSearch(event.target.value)} />
      )}
      <div className="archive-filter-chips" role="group" aria-label={label}>
        {visible.map(renderChoice)}
        {!term && (hiddenCount > 0 || browse) && (
          <button type="button" className="archive-filter-browse" aria-expanded={browse} aria-controls={id}
            ref={toggleButton} onClick={() => setBrowse(!browse)}>
            {browse ? 'Show less' : `+${hiddenCount} more`}
          </button>
        )}
        <span className="archive-filter-extra" id={id} hidden={!browse || Boolean(term)}>
          {browse && !term && remaining.map(renderChoice)}
        </span>
      </div>
      {visible.length === 0 && <p className="archive-filter-empty" role="status">No matching technologies</p>}
    </>
  );
}

function CompletionRange({ criteria }) {
  const drag = useRef(null);
  const includeUndated = criteria.years.includes(NO_COMPLETION_DATE);
  const datedYears = criteria.years.filter((year) => year !== NO_COMPLETION_DATE);
  const start = Math.min(...datedYears, criteria.from ?? firstYear);
  const end = Math.max(...datedYears, criteria.to ?? lastYear);
  const hasRange = criteria.from !== null || criteria.to !== null;
  const min = hasRange ? start : datedYears.length ? Math.min(...datedYears) : firstYear;
  const max = hasRange ? end : datedYears.length ? Math.max(...datedYears) : lastYear;
  const dateActive = hasRange || datedYears.length > 0;
  const savedSelection = datedYears.length > 0 &&
    completionYears.some((year) => year >= min && year <= max && !datedYears.includes(year) &&
      !(hasRange && year >= (criteria.from ?? firstYear) && year <= (criteria.to ?? lastYear)));
  const percent = (year) => `${(year - firstYear) * 100 / (lastYear - firstYear)}%`;

  function updateRange(from, to) {
    if (from === min && to === max && dateActive && !savedSelection) return;
    updatePortfolioFilters({ ...criteria, from, to, years: includeUndated ? [NO_COMPLETION_DATE] : [] },
      drag.current === 'started');
    if (drag.current) drag.current = 'started';
  }

  function toggleUndated() {
    updatePortfolioFilters({
      ...criteria,
      years: toggle(criteria.years, NO_COMPLETION_DATE),
      from: dateActive ? criteria.from : firstYear,
      to: dateActive ? criteria.to : lastYear,
    });
  }

  const handleProps = {
    type: 'range',
    min: firstYear,
    max: lastYear,
    step: 1,
    onPointerDown: () => { drag.current = 'pending'; },
    onPointerUp: () => { drag.current = null; },
    onPointerCancel: () => { drag.current = null; },
    onLostPointerCapture: () => { drag.current = null; },
    onKeyDown: () => { drag.current = null; },
  };

  return (
    <div className="archive-year-filter">
      <div className="archive-year-values" aria-hidden="true"><span>{min}</span><span>{max}</span></div>
      <div className="archive-year-slider" data-near={max - min <= 1}
        style={{ '--archive-year-start': percent(min), '--archive-year-end': percent(max) }}>
        <div className="archive-year-track" aria-hidden="true" />
        <input {...handleProps} className="archive-year-start" aria-label="Earliest completion year"
          aria-valuemax={max} value={min} onChange={(event) => updateRange(Math.min(+event.target.value, max), max)} />
        <input {...handleProps} className="archive-year-end" aria-label="Latest completion year"
          aria-valuemin={min} value={max} onChange={(event) => updateRange(min, Math.max(+event.target.value, min))} />
      </div>
      {savedSelection && <p className="archive-year-note">Saved year selection. Move either handle to set a continuous range.</p>}
      {!dateActive && includeUndated && <p className="archive-year-note">Undated projects only</p>}
      <FilterChoice selected={includeUndated} onClick={toggleUndated}>Include undated projects</FilterChoice>
    </div>
  );
}

export default function ArchiveFilters({ criteria, resultCount }) {
  const canClear = archiveFilterCount(criteria) > 0;

  return (
    <>
      <div className="archive-filter-summary">
        <span><strong>{resultCount}</strong> matching {resultCount === 1 ? 'project' : 'projects'}</span>
        <button type="button" className="archive-filter-clear" aria-disabled={!canClear}
          onClick={canClear ? clearPortfolioFilters : undefined}>Clear All</button>
      </div>
      {groups.map(({ label, options }) => {
        const selected = criteria.facets.filter((id) => getFacet(id).type === label);
        const onToggle = (id) => updatePortfolioFilters({ ...criteria, facets: toggle(criteria.facets, id) });
        return (
          <FilterSection key={label} label={label} count={selected.length}>
            {compactLimits[label]
              ? <RankedChoices label={label} options={options} selected={selected} onToggle={onToggle} />
              : <FilterChoices label={label} options={options} selected={selected} onToggle={onToggle} />}
          </FilterSection>
        );
      })}
      <FilterSection label="Completion Year" count={completionFilterCount(criteria)}>
        <CompletionRange criteria={criteria} />
      </FilterSection>
    </>
  );
}
