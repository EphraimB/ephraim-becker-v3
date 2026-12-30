import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import ActionIcon from '../../components/ActionIcon';
import { filterProjects, marks, shelves } from '../../lib/portfolio-search';
import { updatePortfolioCriteria } from '../../lib/use-portfolio-criteria';
import MakersMark from './MakersMark';

// A long shelf shows its first slates and keeps the rest further back, so the rack stays easy to scan.
const RACK_LIMIT = 12;
const FRONT_SLATES = 10;

const linkLabels = { github: 'See the code', youtube: 'Watch the video', demo: 'Try it' };

// Wide screens have room for a peek beside the rack, so one slate is always pulled out there.
const wideScreen = '(min-width: 901px)';
function subscribeToWidth(notify) {
  const query = window.matchMedia(wideScreen);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}
const isWide = () => window.matchMedia(wideScreen).matches;
const unknownWidth = () => null;

function ShelfLabels({ criteria, selected }) {
  const choices = [{ id: null, label: 'All' }, ...shelves];
  // Pressing a maker's mark adds a label for its slates.
  const mark = Object.values(marks).find(({ id }) => id === criteria.shelf);
  if (mark) choices.push(mark);

  return (
    <div className="shelf-labels" role="group" aria-label="Shelves">
      {choices.map(({ id, label }) => {
        const active = id === criteria.shelf;
        return (
          <button type="button" key={label} className="shelf-label" aria-pressed={active}
            ref={active ? selected : null}
            onClick={() => updatePortfolioCriteria({ ...criteria, shelf: id })}>
            {label} <span className="shelf-count">{filterProjects({ ...criteria, shelf: id }).length}</span>
          </button>
        );
      })}
    </div>
  );
}

function Slate({ entry, depth, pulled, onPull, onStep, onOpen, onMark }) {
  const { project, year } = entry;
  const peekId = `slate-peek-${project.id}`;
  const cover = project.cover || project.image || project.images?.[0];
  const mark = marks[project.made];

  return (
    <li className="slate" data-archive-project={project.id} data-pulled={pulled || undefined}
      style={{ '--slate-depth': depth }}>
      <h3 className="slate-heading">
        <button type="button" className="slate-edge" aria-expanded={pulled} aria-controls={peekId}
          onClick={(event) => onPull(project.id, event.currentTarget)}
          onKeyDown={(event) => {
            const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
            if (!step) return;
            event.preventDefault();
            onStep(project.id, step);
          }}>
          {cover
            ? <img className="slate-thumb" src={project.thumb || cover} alt="" width="64" height="42" />
            : <span className="slate-thumb slate-thumb--blank"><ActionIcon name="hologram" /></span>}
          <span className="slate-name">
            <span className="slate-title">
              {project.title}
              {project.award && <span className="slate-star" role="img" aria-label="Award winner"> ★</span>}
            </span>{' '}
            <span className="slate-hook">{project.hook}</span>
          </span>{' '}
          <span className="slate-facts">
            <span className="slate-year">{year ?? project.status}</span>
            <MakersMark made={project.made} labelled />
          </span>
        </button>
      </h3>

      <div className="slate-peek" id={peekId}>
        {cover && (
          <div className="slate-picture">
            <img src={cover} alt="" loading="lazy" decoding="async" />
            {project.award && <span className="slate-award">{project.award}</span>}
          </div>
        )}
        <div className="slate-copy">
          <p className="slate-peek-title" aria-hidden="true">{project.title}</p>
          <p>{project.description}</p>
          <div className="slate-story">
            <MakersMark made={project.made} />
            <div>
              {mark && (
                <button type="button" className="slate-mark-button" title={`See every slate ${mark.label.toLowerCase()}`}
                  onClick={() => onMark(mark.id)}>{mark.label}</button>
              )}
              <p>{project.story}</p>
            </div>
          </div>
          {project.technologies.length > 0 && (
            <p className="slate-tools"><strong>Built with</strong> {project.technologies.join(', ')}</p>
          )}
          <div className="slate-actions">
            <button type="button" className="slate-action slate-action--main" aria-haspopup="dialog"
              onClick={(event) => onOpen(project, event.currentTarget)}>
              <ActionIcon name="hologram" /> Activate hologram
            </button>
            {project.links.filter(({ type }) => linkLabels[type]).map(({ src, type }) => (
              <a key={src} className="slate-action" href={src} target="_blank" rel="noopener noreferrer">
                {linkLabels[type]}
              </a>
            ))}
          </div>
        </div>
      </div>
    </li>
  );
}

export default function SlateRack({ criteria, entries, onOpen }) {
  const rack = useRef(null);
  const selectedShelf = useRef(null);
  const moved = useRef(null);
  const [pulledId, setPulledId] = useState(null);
  const [expandedRack, setExpandedRack] = useState(null);
  const wide = useSyncExternalStore(subscribeToWidth, isWide, unknownWidth);

  const rackKey = JSON.stringify([criteria.shelf, criteria.query]);
  const shortened = entries.length > RACK_LIMIT && expandedRack !== rackKey;
  const visible = shortened ? entries.slice(0, FRONT_SLATES) : entries;
  const pulledIsHere = visible.some(({ project }) => project.id === pulledId);
  const openId = pulledIsHere ? pulledId : wide ? visible[0]?.project.id : null;

  // On a phone, closing the slate above moves the page. Hold the pressed slate still, then bring it to the top.
  useLayoutEffect(() => {
    const press = moved.current;
    moved.current = null;
    if (!press || isWide()) return;
    window.scrollBy({ top: press.edge.getBoundingClientRect().top - press.top, behavior: 'instant' });
    if (openId === null) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    press.edge.scrollIntoView({ block: 'start', behavior: still ? 'instant' : 'smooth' });
  }, [openId]);

  function pull(id, edge) {
    if (id === openId && wide) return;
    moved.current = { edge, top: edge.getBoundingClientRect().top };
    setPulledId(id === openId ? null : id);
  }

  function step(id, offset) {
    const index = visible.findIndex(({ project }) => project.id === id);
    const next = visible[(index + offset + visible.length) % visible.length].project.id;
    const edge = rack.current.querySelector(`[data-archive-project="${next}"] .slate-edge`);
    edge.focus({ preventScroll: wide === false });
    if (next !== openId) pull(next, edge);
  }

  function openMark(shelf) {
    flushSync(() => {
      setPulledId(null);
      updatePortfolioCriteria({ shelf });
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    selectedShelf.current?.focus({ preventScroll: true });
  }

  function showFurtherBack() {
    flushSync(() => setExpandedRack(rackKey));
    rack.current.querySelectorAll('.slate-edge')[FRONT_SLATES]?.focus();
  }

  return (
    <>
      <ShelfLabels criteria={criteria} selected={selectedShelf} />
      {entries.length > 0 && (
        <ol className="slate-rack" ref={rack} data-measured={wide !== null || undefined}
          data-used={pulledId !== null || undefined}
          style={{ '--rack-rows': visible.length + Number(shortened) }}>
          {visible.map((entry, index) => (
            <Slate key={entry.project.id} entry={entry} depth={(visible.length - 1 - index) / visible.length}
              pulled={entry.project.id === openId} onPull={pull} onStep={step} onOpen={onOpen} onMark={openMark} />
          ))}
          {shortened && (
            <li className="slate-more">
              <button type="button" onClick={showFurtherBack}>
                {entries.length - FRONT_SLATES} more slates further back
              </button>
            </li>
          )}
        </ol>
      )}
    </>
  );
}
