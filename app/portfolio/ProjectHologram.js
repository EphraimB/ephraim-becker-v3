import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ActionIcon from '../../components/ActionIcon';
import CloseButton from '../../components/CloseButton';
import { projectMarks } from '../../lib/portfolio-search';
import MakersMark from './MakersMark';
import ProjectLinks from './ProjectLinks';
import './hologram.css';

function month(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) return null;
  return new Date(`${date}T00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function timeline({ started, finished, status }) {
  const from = month(started);
  const to = month(finished);
  if (!to) return finished || status;
  return from && from !== to ? `${from} to ${to}` : to;
}

// The full project, projected from its slate. Everything is in one view, so nothing hides behind a tab.
export default function ProjectHologram({ project, opener, onClose }) {
  const images = project.images ?? (project.image ? [project.image] : []);
  const [shot, setShot] = useState(() => Math.max(0, images.indexOf(project.cover)));
  const [enlarged, setEnlarged] = useState(false);

  const dialog = useRef(null);
  const close = useRef(null);
  const stage = useRef(null);
  const lightboxClose = useRef(null);
  const wasEnlarged = useRef(false);

  const hasMedia = Boolean(project.video) || images.length > 0;

  useEffect(() => {
    document.documentElement.classList.add('modal-open');
    return () => document.documentElement.classList.remove('modal-open');
  }, []);

  useLayoutEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    close.current.focus({ preventScroll: true });
    return () => {
      modal.close();
      // A project opened from a link or the Back button has no opener, so focus goes to its slate.
      const slate = document.querySelector(`[data-archive-project="${project.id}"]`);
      const target = slate?.contains(opener.current) ? opener.current : slate?.querySelector('button');
      (target ?? document.querySelector('.shelf-label'))?.focus({ preventScroll: true });
    };
  }, [project.id, opener]);

  useLayoutEffect(() => {
    if (enlarged) lightboxClose.current.focus({ preventScroll: true });
    else if (wasEnlarged.current) stage.current?.focus({ preventScroll: true });
    wasEnlarged.current = enlarged;
  }, [enlarged]);

  const stepImage = (offset) => (shot + offset + images.length) % images.length;

  function dismiss() {
    if (enlarged) setEnlarged(false);
    else onClose();
  }

  function handleLightboxKeys(event) {
    if (event.key === 'Tab') {
      const controls = event.currentTarget.querySelectorAll('button:not([tabindex="-1"])');
      const first = controls[0];
      const last = controls[controls.length - 1];
      if ((event.shiftKey && event.target === first) || (!event.shiftKey && event.target === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
      return;
    }

    if (images.length < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
    const selectors = event.target.closest('.lightbox-dots');
    const index = {
      ArrowLeft: stepImage(-1),
      ArrowRight: stepImage(1),
      Home: selectors ? 0 : undefined,
      End: selectors ? images.length - 1 : undefined,
    }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    setShot(index);
    selectors?.querySelectorAll('button')[index]?.focus({ preventScroll: true });
  }

  return (
    <dialog className="hologram-dialog" ref={dialog}
      aria-labelledby={enlarged ? undefined : 'hologram-title'}
      aria-label={enlarged ? `${project.title} picture viewer` : undefined}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        dismiss();
      }}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}>
      <div className="hologram" inert={enlarged}>
        <div className="hologram-head">
          <div className="hologram-name">
            <h2 id="hologram-title">{project.title}</h2>
            <p className="hologram-facts">
              {project.award && <span className="slate-award">{project.award}</span>}
              {projectMarks(project).map(({ made, label }) => (
                <span key={made}><MakersMark made={made} /> {label}</span>
              ))}
              <span>{timeline(project)}</span>
            </p>
          </div>
          <CloseButton label="Close project" onClick={onClose} ref={close} />
        </div>

        <div className="hologram-body" data-media={hasMedia || undefined}>
          {hasMedia && (
            <div className="hologram-media">
              {project.video ? (
                <div className="hologram-stage">
                  <iframe src={project.video} title={project.title} allowFullScreen
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" />
                </div>
              ) : (
                <button type="button" className="hologram-stage" ref={stage} aria-haspopup="dialog"
                  aria-label={`Enlarge picture ${shot + 1} of ${images.length}: ${project.title}`}
                  onClick={() => setEnlarged(true)}>
                  <img src={images[shot]} alt="" />
                  <span className="hologram-enlarge">
                    <ActionIcon name="expand" /> {images.length > 1 && `${shot + 1} of ${images.length} · `}Enlarge
                  </span>
                </button>
              )}
              {!project.video && images.length > 1 && (
                <div className="hologram-strip" role="group" aria-label="Choose a picture">
                  {images.map((src, index) => (
                    <button type="button" key={src} aria-label={`Show picture ${index + 1} of ${images.length}`}
                      aria-current={index === shot || undefined} onClick={() => setShot(index)}>
                      <img src={src} alt="" loading="lazy" decoding="async" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="hologram-copy">
            <p className="hologram-lead">{project.description}</p>
            {project.details && (
              <section>
                <h3>How I made it</h3>
                <p>{project.details}</p>
              </section>
            )}
            {project.takeaways && (
              <section>
                <h3>What I learned</h3>
                <p>{project.takeaways}</p>
              </section>
            )}
            {project.technologies.length > 0 && (
              <p className="hologram-tools">
                <strong>Built with</strong>{' '}
                {project.technologies.map(({ name, use }, index) => (
                  <span key={name}>{index > 0 && ', '}<b>{name}</b>{use && ` ${use}`}</span>
                ))}
              </p>
            )}
          </div>

          {project.links.length > 0 && (
            <div className="hologram-actions"><ProjectLinks links={project.links} /></div>
          )}
        </div>
      </div>

      {/* A picture enlarged to fill the screen */}
      {enlarged && (
        <div className="lightbox-overlay" onKeyDown={handleLightboxKeys}
          onClick={(event) => { if (event.target === event.currentTarget) setEnlarged(false); }}>
          <div className="lightbox-hud">
            <span className="lightbox-label" role="status" aria-atomic="true">
              Picture {shot + 1} of {images.length}
            </span>
            <CloseButton label="Close picture" onClick={() => setEnlarged(false)} ref={lightboxClose} />
          </div>

          <div className="lightbox-stage">
            {images.length > 1 && (
              <button type="button" className="lightbox-arrow lightbox-arrow--back" aria-label="Previous picture"
                onClick={() => setShot(stepImage(-1))}>
                <ActionIcon name="back" />
              </button>
            )}
            <div className="lightbox-image-box">
              <img src={images[shot]} alt={`${project.title}, picture ${shot + 1}`} className="lightbox-image" />
            </div>
            {images.length > 1 && (
              <button type="button" className="lightbox-arrow lightbox-arrow--next" aria-label="Next picture"
                onClick={() => setShot(stepImage(1))}>
                <ActionIcon name="back" />
              </button>
            )}
          </div>

          {images.length > 1 && (
            <div className="lightbox-dots" role="group" aria-label="Choose a picture">
              {images.map((src, index) => (
                <button key={src} type="button" className="lightbox-dot"
                  aria-label={`Show picture ${index + 1} of ${images.length}: ${project.title}`}
                  aria-current={shot === index || undefined} tabIndex={shot === index ? 0 : -1}
                  onClick={() => setShot(index)} />
              ))}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
