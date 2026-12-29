import { useEffect, useRef, useState } from 'react';
import ActionIcon from '../../components/ActionIcon';

function ProjectCover({ source, eager }) {
  const [failed, setFailed] = useState(false);
  const image = useRef(null);

  useEffect(() => {
    if (image.current?.complete && !image.current.naturalWidth) setFailed(true);
  }, []);

  return (
    <div className="archive-project-cover" aria-hidden="true">
      {source && !failed ? (
        <img ref={image} src={source} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async"
          onError={() => setFailed(true)} />
      ) : (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="25" cy="22" r="12" />
          <ellipse cx="25" cy="22" rx="21" ry="5" transform="rotate(-30 25 22)" />
          <path d="M7 39h11m5 0h4" />
        </svg>
      )}
    </div>
  );
}

export default function ArchiveProject({ entry, index, view, onOpen }) {
  const { project, year } = entry;
  const imageLed = view === 'cards' || view === 'list';
  const titles = view === 'titles';
  const category = <span className="project-card-category">{project.category}</span>;

  return (
    <article data-archive-project={project.id}
      className={`project-card ${project.vibeCoded && !titles ? 'vibe-coded-card' : ''}`}>
      <span className="archive-entry-surface" aria-hidden="true" />
      {imageLed && <ProjectCover source={project.image || project.images?.[0]} eager={index === 0} />}
      <div className="archive-entry-copy">
        {!titles && (
          <div className="project-card-header">
            {category}
            {project.vibeCoded && <span className="badge-vibe-coded">🤖 VIBE CODED WITH AI</span>}
          </div>
        )}
        <h3 className="project-card-title">
          <button type="button" className="project-title-button" aria-haspopup="dialog"
            onClick={(event) => onOpen(project, event.currentTarget)}>{project.title}</button>
        </h3>
        {imageLed && <p className="project-card-desc">{project.description}</p>}
      </div>
      {titles ? (
        <div className="archive-title-meta">
          {category}
          <span className="project-card-date">{year ?? project.status}</span>
        </div>
      ) : (
        <div className="archive-entry-meta">
          {view !== 'list' && project.technologies.length > 0 && (
            <div className="project-card-techs">
              {project.technologies.slice(0, 3).map((tech) => <span key={tech} className="project-tech-chip">{tech}</span>)}
            </div>
          )}
          <div className="project-card-meta">
            <span className="project-card-date">{project.finished || project.status}</span>
            {view === 'cards' && (
              <span className="city-pill"><ActionIcon name="hologram" /> Activate hologram</span>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
