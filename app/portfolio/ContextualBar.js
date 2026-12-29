'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import ArchiveFilters, { archiveFilterCount } from './ArchiveFilters';
import './contextual-bar.css';

const views = [
  ['cards', 'Cards', 'M2 2h24v16H2zM5 5h18v6H5zm0 9h13'],
  ['compact', 'Compact', 'M2 3h10v6H2zm14 0h10v6H16zM2 12h10v6H2zm14 0h10v6H16z'],
  ['list', 'List', 'M2 3h7v6H2zm0 9h7v6H2zM13 4h13m-13 4h9m-9 5h13m-13 4h9'],
  ['titles', 'Titles', 'M3 4h22M3 10h17M3 16h20'],
];
const groups = [
  ['filter', 'Filters', 'filter'],
  ['sort', 'Sort', 'sort'],
  ['view', 'View', 'grid'],
];
const dateDirections = ['newest', 'oldest'];
const alphabetDirections = ['az', 'za'];
const sortLabels = { newest: 'Newest', oldest: 'Oldest', az: 'A–Z', za: 'Z–A' };

const paths = {
  filter: 'M4 7h16M7 12h10m-7 5h4',
  sort: 'M8 4v15m-4-4 4 4 4-4M14 6h6m-6 5h4m-4 5h2',
  grid: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
  down: 'M12 4v15m-5-5 5 5 5-5',
};

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

function SortToggle({ label, directions, current, active, onSelect }) {
  const reverse = current === directions[1];
  const next = active ? directions[reverse ? 0 : 1] : current;

  return (
    <button className="archive-sort-toggle" type="button" aria-pressed={active}
      aria-label={`${label} sort: ${sortLabels[current]}. ${active ? 'Reverse to' : 'Use'} ${sortLabels[next]}`}
      data-reverse={reverse} onClick={() => onSelect(next)}>
      <span className="archive-sort-direction" aria-hidden="true"><Icon name="down" />{sortLabels[current]}</span>
      <span className="archive-sort-instruction" aria-hidden="true">Tap to reverse</span>
    </button>
  );
}

function focusOption(panel, button) {
  if (!button) return;
  button.focus({ preventScroll: true });
  const top = button.offsetTop;
  if (top < panel.scrollTop || button.offsetHeight > panel.clientHeight) panel.scrollTop = top;
  else if (top + button.offsetHeight > panel.scrollTop + panel.clientHeight) {
    panel.scrollTop = top + button.offsetHeight - panel.clientHeight;
  }
}

export default function ContextualBar({ criteria, activeSort, resultCount, disabled }) {
  const panelId = useId();
  const root = useRef(null);
  const panel = useRef(null);
  const trigger = useRef(null);
  const safeArea = useRef(null);
  const [open, setOpen] = useState(null);

  const activeView = criteria.archiveView ?? 'cards';
  const filterCount = archiveFilterCount(criteria);
  const dateActive = dateDirections.includes(activeSort);
  const date = dateActive ? activeSort : criteria.archiveDate;
  const alphabetical = dateActive ? criteria.archiveAlphabetical : activeSort;

  useEffect(() => {
    if (disabled) setOpen(null);
  }, [disabled]);

  useLayoutEffect(() => {
    if (!open || disabled) return;
    const viewport = window.visualViewport;
    const bar = root.current;
    const compact = window.matchMedia('(max-width: 600px), (max-width: 900px) and (pointer: coarse)');
    const measure = () => {
      if (open === 'filter' && viewport) {
        const offset = window.innerHeight - (viewport.height + viewport.offsetTop);
        bar.style.setProperty('--archive-keyboard-offset', `${Math.max(0, offset)}px`);
      }
      const rect = trigger.current.getBoundingClientRect();
      const insets = getComputedStyle(safeArea.current);
      const left = (viewport?.offsetLeft ?? 0) + parseFloat(insets.paddingLeft);
      const right = (viewport?.offsetLeft ?? 0) + (viewport?.width ?? window.innerWidth)
        - parseFloat(insets.paddingRight);
      const preferredWidth = compact.matches ? 312 : open === 'filter' ? 362 : 218;
      const width = Math.max(0, Math.min(preferredWidth, right - left));
      const center = rect.left + rect.width / 2;
      const start = Math.max(left, Math.min(center - width / 2, right - width));
      const height = rect.top - (viewport?.offsetTop ?? 0) - parseFloat(insets.paddingTop);
      const style = panel.current.style;
      style.setProperty('--dropup-room', `${Math.max(0, height)}px`);
      style.setProperty('--dropup-mobile-width', `${width}px`);
      style.setProperty('--dropup-mobile-left', `${start - rect.left}px`);
      style.setProperty('--dropup-mobile-origin', `${center - start}px`);
    };
    measure();
    const first = open === 'filter'
      ? panel.current.querySelector('.archive-filter-heading')
      : panel.current.querySelector('[aria-pressed="true"]') ?? panel.current.querySelector('button');
    focusOption(panel.current, first);
    viewport?.addEventListener('resize', measure);
    viewport?.addEventListener('scroll', measure);
    window.addEventListener('resize', measure);
    return () => {
      if (open === 'filter') bar.style.removeProperty('--archive-keyboard-offset');
      viewport?.removeEventListener('resize', measure);
      viewport?.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [open, disabled]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event) => {
      if (!root.current?.contains(event.target)) setOpen(null);
    };
    document.addEventListener('click', dismiss);
    return () => document.removeEventListener('click', dismiss);
  }, [open]);

  function closeAndRestore() {
    trigger.current?.focus({ preventScroll: true });
    setOpen(null);
  }

  function apply(group, value) {
    const url = new URL(window.location.href);
    const params = url.searchParams;
    if (group === 'sort') {
      params.set('archiveSort', value);
      const sortingByDate = dateDirections.includes(value);
      params.set('archiveDate', sortingByDate ? value : date);
      params.set('archiveAlphabetical', sortingByDate ? alphabetical : value);
    } else if (value === 'cards') {
      params.delete('archiveView');
    } else params.set('archiveView', value);

    if (url.href !== window.location.href) {
      window.history.pushState(null, '', url);
      window.dispatchEvent(new Event('ares-search-change'));
    }
    if (group !== 'sort') closeAndRestore();
  }

  function handleKeys(event) {
    if (!open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeAndRestore();
      return;
    }
    if (open === 'filter') return;
    const buttons = [...panel.current.querySelectorAll('button')];
    const index = buttons.indexOf(event.target);
    if (index === -1) return;
    const vertical = open === 'sort' ? 1 : 2;
    const next = {
      ArrowLeft: vertical === 2 && index % 2 ? index - 1 : index,
      ArrowRight: vertical === 2 && index % 2 === 0 ? index + 1 : index,
      ArrowUp: index >= vertical ? index - vertical : index,
      ArrowDown: index + vertical < buttons.length ? index + vertical : index,
      Home: 0,
      End: buttons.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    focusOption(panel.current, buttons[next]);
  }

  if (disabled) return null;
  return (
    <nav className="archive-context" aria-label="Portfolio actions" ref={root} onKeyDown={handleKeys}>
      <span className="archive-context-safe-area" ref={safeArea} aria-hidden="true" />
      {groups.map(([group, label, icon]) => (
        <div className="archive-context-slot" key={group}>
          <button className="archive-context-trigger" type="button"
            ref={open === group ? trigger : null}
            aria-expanded={open === group} aria-controls={open === group ? panelId : undefined}
            onClick={() => setOpen(open === group ? null : group)}>
            <Icon name={icon} />
            <span>{label}</span>
            {group === 'filter' && filterCount > 0 && (
              <span className="archive-filter-badge" aria-label={`${filterCount} selected`}>{filterCount}</span>
            )}
          </button>
          {open === group && (
            <div className={`archive-context-panel archive-${group}-panel`}
              id={panelId} ref={panel} role="group" aria-label={label}>
              {group === 'filter' ? (
                <ArchiveFilters criteria={criteria} resultCount={resultCount} />
              ) : group === 'sort' ? (
                <>
                  <SortToggle label="Date" directions={dateDirections} current={date}
                    active={dateActive} onSelect={(value) => apply(group, value)} />
                  <SortToggle label="Alphabetical" directions={alphabetDirections} current={alphabetical}
                    active={!dateActive} onSelect={(value) => apply(group, value)} />
                </>
              ) : views.map(([value, text, diagram]) => (
                <button className="archive-context-option" type="button" key={value}
                  aria-pressed={activeView === value} onClick={() => apply(group, value)}>
                  <svg className="archive-view-diagram" viewBox="0 0 28 20" fill="none"
                    stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={diagram} />
                  </svg>
                  <span>{text}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </nav>
  );
}
