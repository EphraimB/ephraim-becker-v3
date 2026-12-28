'use client';

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

import PROJECTS from '../../data/projects.json';
import { filterProjects, interpretPortfolioQuery } from '../../lib/portfolio-search';
import { usePortfolioCriteria } from '../../lib/use-portfolio-criteria';
import './styles.css';
import ContextualBar from './ContextualBar';
import ArchiveProject from './ArchiveProject';
import useArchiveViewMotion from './useArchiveViewMotion';


function LinkedProject({ onSelect }) {
  const projectId = useSearchParams().get('project');
  const previousId = useRef(null);

  useEffect(() => {
    if (projectId || previousId.current) {
      onSelect(PROJECTS.find((entry) => String(entry.id) === projectId) ?? null);
    }
    previousId.current = projectId;
  }, [projectId, onSelect]);

  return null;
}

function useArchiveSortMotion(sort, view) {
  const grid = useRef(null);
  const previous = useRef(null);

  useLayoutEffect(() => {
    const width = grid.current.clientWidth;
    const cards = new Map([...grid.current.querySelectorAll('[data-archive-project]')].map((card) =>
      [card.dataset.archiveProject, { card, x: card.offsetLeft, y: card.offsetTop }]
    ));
    const before = previous.current;
    previous.current = { sort, view, width, cards };
    if (!before || before.sort === sort || before.view !== view || before.width !== width ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const animations = [];
    for (const [id, { card, x, y }] of cards) {
      const start = before.cards.get(id);
      if (!start || (start.x === x && start.y === y)) continue;
      animations.push(card.animate(
        [{ translate: `${start.x - x}px ${start.y - y}px` }, { translate: '0 0' }],
        { duration: 240, easing: 'cubic-bezier(.22,.75,.28,1)' },
      ));
    }
    return () => animations.forEach((animation) => animation.cancel());
  });

  return grid;
}

export default function PortfolioDome() {
  const [transitState, setTransitState] = useState('slide-active');
  const [activeProject, setActiveProject] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [viewedImage, setViewedImage] = useState(null);
  const [downloadDropdownOpen, setDownloadDropdownOpen] = useState(false);

  const dialog = useRef(null);
  const opener = useRef(null);
  const dialogClose = useRef(null);
  const lightboxClose = useRef(null);
  const galleryOpener = useRef(null);
  const projectId = activeProject?.id;
  const lightboxOpen = lightboxIndex !== null;

  const closeProject = () => {
    setActiveProject(null);
    setLightboxIndex(null);
    setDownloadDropdownOpen(false);
    const url = new URL(window.location.href);
    if (url.searchParams.has('project')) {
      url.searchParams.delete('project');
      window.history.replaceState(null, '', url);
    }
  };

  const getLightboxImages = () => {
    if (!activeProject) return [];
    if (activeProject.images) return activeProject.images;
    if (activeProject.image) return [activeProject.image];
    return [];
  };

  const lightboxImages = getLightboxImages();
  const currentScreenshot = lightboxIndex ?? (viewedImage?.projectId === projectId ? viewedImage?.index ?? null : null);
  const hasHiddenCurrentScreenshot = currentScreenshot !== null && currentScreenshot >= 4;

  const downloadLinks = activeProject && activeProject.links ? activeProject.links.filter(l => l.type === 'download') : [];
  const otherLinks = activeProject && activeProject.links ? activeProject.links.filter(l => l.type !== 'download') : [];

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const walkDir = window.sessionStorage.getItem('walk-direction');
      if (walkDir === 'left') {
        setTransitState('slide-right');
      } else if (walkDir === 'right') {
        setTransitState('slide-left');
      }
      window.sessionStorage.removeItem('walk-direction');

      const timer = setTimeout(() => {
        setTransitState('slide-active');
      }, 50);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    setDownloadDropdownOpen(false);
    setLightboxIndex(null);
    if (activeProject) {
      document.documentElement.classList.add('modal-open');
    } else {
      document.documentElement.classList.remove('modal-open');
    }
    return () => {
      document.documentElement.classList.remove('modal-open');
    };
  }, [activeProject]);

  useLayoutEffect(() => {
    if (!projectId) return;
    const modal = dialog.current;
    modal.showModal();
    dialogClose.current.focus({ preventScroll: true });
    return () => {
      modal.close();
      const target = opener.current?.isConnected
        ? opener.current
        : document.querySelector(`[data-archive-project="${projectId}"] button`);
      (target ?? document.querySelector('.portfolio-info-heading'))?.focus({ preventScroll: true });
      opener.current = null;
    };
  }, [projectId]);

  useLayoutEffect(() => {
    if (lightboxOpen) lightboxClose.current?.focus({ preventScroll: true });
    else if (galleryOpener.current) {
      const thumbnail = galleryOpener.current;
      galleryOpener.current = null;
      if (dialog.current?.open) {
        (thumbnail.isConnected ? thumbnail : dialogClose.current)?.focus({ preventScroll: true });
      }
    }
  }, [lightboxOpen]);

  function openLightbox(index, event) {
    galleryOpener.current = event.currentTarget;
    setLightboxIndex(index);
  }

  function closeLightbox() {
    setViewedImage({ projectId, index: lightboxIndex });
    setLightboxIndex(null);
  }

  function stepImage(index, offset) {
    return (index + offset + lightboxImages.length) % lightboxImages.length;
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

    if (lightboxImages.length < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
    const selectors = event.target.closest('.lightbox-dots');
    const index = {
      ArrowLeft: stepImage(lightboxIndex, -1),
      ArrowRight: stepImage(lightboxIndex, 1),
      Home: selectors ? 0 : undefined,
      End: selectors ? lightboxImages.length - 1 : undefined,
    }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    setLightboxIndex(index);
    selectors?.querySelectorAll('button')[index]?.focus({ preventScroll: true });
  }

  const criteria = usePortfolioCriteria();
  const interpreted = interpretPortfolioQuery(criteria.query);
  const sortedProjects = filterProjects(criteria, interpreted);
  const activeSort = criteria.archiveSort ?? interpreted.sort ?? criteria.sort;
  const grid = useArchiveSortMotion(activeSort, criteria.archiveView);
  useArchiveViewMotion(grid, criteria.archiveView);
  const filterKey = JSON.stringify([criteria.facets, criteria.years, criteria.from, criteria.to]);
  const previousFilters = useRef(filterKey);

  useEffect(() => {
    if (previousFilters.current === filterKey) return;
    previousFilters.current = filterKey;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animation = grid.current.animate([{ opacity: .72 }, { opacity: 1 }], {
      duration: 180,
      easing: 'ease-out',
    });
    return () => animation.cancel();
  }, [filterKey, grid]);

  function openProject(project, trigger) {
    opener.current = trigger;
    const url = new URL(window.location.href);
    url.searchParams.set('project', String(project.id));
    window.history.pushState(null, '', url);
    setActiveProject(project);
  }

  return (
    <div className="citizen-card-shell portfolio-shell">
      <Suspense fallback={null}>
        <LinkedProject onSelect={setActiveProject} />
      </Suspense>
      {/* Walking Transit Sweeper Overlays */}
      <div className="walking-motion-overlay portfolio-walking-overlay"></div>

      {/* Bubbly floating content area */}
      <div className={`walking-content-container ${transitState} portfolio-content-container`}>

        {/* Upper Information Panel */}
        <div className="bubbly-panel portfolio-info-panel">
          <h3 className="portfolio-info-heading" tabIndex={-1}>
            Holographic Project Archives
          </h3>
          <p className="portfolio-info-text">
            Explore Ephraim Becker’s projects. Use the Dynamic Island to search and refine the archive.
          </p>
        </div>

        {/* Scrollable Project Cards Grid */}
        <p className="portfolio-result-count" role="status">
          {sortedProjects.length} {sortedProjects.length === 1 ? 'project' : 'projects'}{criteria.query.trim() && ` matching “${criteria.query.trim()}”`}
        </p>
        <div className="custom-scroll portfolio-scroll-area">

          <div className="portfolio-grid-deck" data-archive-view={criteria.archiveView} ref={grid}>
            {sortedProjects.length === 0 ? (
              <div className="portfolio-empty-state">
                <span className="portfolio-empty-icon">🛰️</span>
                <h4 className="portfolio-empty-title">NO PROJECTS MATCHED SECTOR QUERY</h4>
                <p className="portfolio-empty-desc">
                  Try another search or choose Clear All under Filters.
                </p>
              </div>
            ) : (
              sortedProjects.map((entry, index) => (
                <ArchiveProject key={entry.project.id} entry={entry} index={index}
                  view={criteria.archiveView} onOpen={openProject} />
              ))
            )}
          </div>

        </div>

      </div>

      <ContextualBar criteria={criteria} activeSort={activeSort} resultCount={sortedProjects.length}
        disabled={Boolean(activeProject)} />

      {/* FULL-SCREEN IMMERSIVE HOLOGRAPHIC MODAL OVERLAY */}
      {activeProject && (
        <dialog className="portfolio-modal-overlay" ref={dialog}
          aria-labelledby={lightboxOpen ? undefined : 'archive-project-title'}
          aria-label={lightboxOpen ? `${activeProject.title} image viewer` : undefined}
          onClick={(event) => { if (event.target === event.currentTarget) closeProject(); }}
          onKeyDown={(event) => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            event.stopPropagation();
            if (lightboxOpen) closeLightbox();
            else closeProject();
          }}
          onCancel={(event) => {
            event.preventDefault();
            if (lightboxOpen) closeLightbox();
            else closeProject();
          }}>
          <div
            className="portfolio-modal-content"
            inert={lightboxOpen}
          >
            {/* Modal Header */}
            <div className="portfolio-modal-header">
              <div className="portfolio-modal-title-bar">
                <span className="portfolio-modal-title">
                  // HOLOGRAM_SECTOR: {activeProject.category.toUpperCase()}
                </span>
                {activeProject.vibeCoded && (
                  <span className="badge-vibe-coded badge-vibe-coded--aligned">
                    🤖 VIBE CODED WITH AI
                  </span>
                )}
              </div>
              <button
                onClick={closeProject}
                className="hud-btn portfolio-modal-close" ref={dialogClose}
              >
                [ ✕ CLOSE ARCHIVE ]
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="custom-scroll portfolio-modal-scroll">
              <div className="modal-columns-grid">

                {/* Left Column: Embed Media & Visual Canvas */}
                <div className="modal-left-col">
                  <h4 className="modal-left-heading">
                    VISUAL MEDIA COMPONENT
                  </h4>

                  {/* YouTube Embed Player */}
                  {activeProject.video ? (
                    <div className="modal-video-wrapper">
                      <iframe
                        src={activeProject.video}
                        title={activeProject.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="modal-video-frame"
                      />
                    </div>
                  ) : (
                    <div className="modal-gallery-wrapper">
                      {hasHiddenCurrentScreenshot && (
                        <span className="archive-gallery-status" id="archive-gallery-last-viewed">
                          Last viewed screenshot {currentScreenshot + 1} of {lightboxImages.length}
                        </span>
                      )}
                      <div className={`modal-gallery-grid ${activeProject.images ? 'modal-gallery-grid--multi' : ''}`}>
                        {lightboxImages.length ? (
                          lightboxImages.slice(0, 4).map((img, idx) => {
                            const showAll = idx === 3 && lightboxImages.length > 4;
                            const single = !activeProject.images;
                            return (
                              <button type="button" key={idx} onClick={(event) => openLightbox(idx, event)}
                                className={`gallery-thumbnail${single ? ' gallery-thumbnail--single' : ''}`}
                                aria-haspopup="dialog" aria-current={currentScreenshot === idx ? 'true' : undefined}
                                aria-describedby={showAll && hasHiddenCurrentScreenshot ? 'archive-gallery-last-viewed' : undefined}
                                aria-label={showAll
                                  ? `View all ${lightboxImages.length} screenshots of ${activeProject.title}, starting at screenshot ${idx + 1}`
                                  : `Enlarge screenshot ${idx + 1} of ${lightboxImages.length}: ${activeProject.title}`}>
                                <img
                                  src={img}
                                  alt=""
                                  className={single ? 'gallery-single-img' : 'gallery-thumb-img'}
                                />
                                {showAll && (
                                  <span className="gallery-thumbnail-overlay">
                                    <span className="gallery-overlay-count">+{lightboxImages.length - 3}</span>
                                    <span className="gallery-overlay-text">more screenshots</span>
                                  </span>
                                )}
                                <span className="gallery-thumb-label">
                                  {showAll ? '[ VIEW ALL SCREENSHOTS 🔍 ]' : single
                                    ? '[ EXPAND SCREENSHOT 🔍 ]' : `[ EXPAND SCREENSHOT ${idx + 1} 🔍 ]`}
                                </span>
                              </button>
                            );
                          })
                        ) : (
                          /* Default Visual placeholder if zero media */
                          <div className="modal-media-placeholder">
                            <span className="modal-placeholder-icon">🗃️</span>
                            <span className="modal-placeholder-label">HOLOGRAPHIC COMPONENT LOCALIZED</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Metadata Timelines */}
                  <div className="modal-meta-grid">
                    <div className="modal-meta-item">
                      <span className="modal-meta-label">COMMENCED</span>
                      <span className="modal-meta-value">{activeProject.started || "--"}</span>
                    </div>
                    <div className="modal-meta-item">
                      <span className="modal-meta-label">COMPLETED</span>
                      <span className="modal-meta-value">{activeProject.finished || "ACTIVE"}</span>
                    </div>
                  </div>

                </div>

                {/* Right Column: Holographic Details & Telemetry */}
                <div className="modal-right-col">
                  <div>
                    <h3 className="modal-project-title" id="archive-project-title">
                      {activeProject.title}
                    </h3>
                    <span className="modal-project-category">
                      CATEGORY // {activeProject.category.toUpperCase()}
                    </span>

                    {/* Quick Tech Summary Panel */}
                    <div className="modal-desc-panel">
                      <span className="modal-desc-label">
                        SYSTEM DESCRIPTION
                      </span>
                      <p className="modal-desc-text">
                        {activeProject.description}
                      </p>
                    </div>

                    {/* High-Tech Details Panel */}
                    <div className="modal-details-stack">
                      <div>
                        <h4 className="modal-section-heading">
                          DEVELOPMENT DETAILS &amp; CHALLENGES
                        </h4>
                        <p className="modal-section-text">
                          {activeProject.details}
                        </p>
                      </div>

                      <div>
                        <h4 className="modal-section-heading modal-section-heading--emerald">
                          CORE RETROSPECTIVE TAKEAWAYS
                        </h4>
                        <p className="modal-section-text modal-section-text--secondary">
                          {activeProject.takeaways}
                        </p>
                      </div>
                    </div>

                  </div>

                  <div>
                    {/* Tech Stack Chips */}
                    {activeProject.technologies && activeProject.technologies.length > 0 && (
                      <div className="modal-tech-row">
                        <span className="modal-tech-label">
                          TECHNOLOGICAL STACK UTILIZED:
                        </span>
                        <div className="modal-tech-chips">
                          {activeProject.technologies.map((tech, idx) => (
                            <span key={idx} className="modal-tech-chip">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Operational Action Buttons */}
                    <div className="modal-actions-row">
                      {/* Non-download direct links (GitHub, YouTube) */}
                      {otherLinks.map((link, idx) => (
                        <a
                          key={idx}
                          href={link.src}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hud-btn modal-link-btn modal-link-btn--cyan"
                        >
                          {link.type === 'youtube' ? '🎬 ' : '📂 '}
                          {link.description.toUpperCase()}
                        </a>
                      ))}

                      {/* Download link handling */}
                      {downloadLinks.length === 1 && (
                        <a
                          href={downloadLinks[0].src}
                          download
                          className="hud-btn modal-link-btn modal-link-btn--green"
                        >
                          📥 {downloadLinks[0].description.toUpperCase()}
                        </a>
                      )}

                      {downloadLinks.length > 1 && (
                        <div className="modal-download-wrapper">
                          <button
                            onClick={() => setDownloadDropdownOpen(!downloadDropdownOpen)}
                            className="hud-btn modal-link-btn modal-link-btn--green"
                          >
                            📥 DOWNLOAD CONCEPT DECK {downloadDropdownOpen ? '▲' : '▼'}
                          </button>

                          {downloadDropdownOpen && (
                            <div className="modal-download-dropdown">
                              {downloadLinks.map((link, idx) => (
                                <a
                                  key={idx}
                                  href={link.src}
                                  download
                                  onClick={() => setDownloadDropdownOpen(false)}
                                  className="modal-download-item dropdown-item-hover"
                                >
                                  📄 {link.description}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {(!activeProject.links || activeProject.links.length === 0) && (
                        <span className="modal-no-links">
                          NO OUTBOUND EXTERNAL DATA PORT DETECTED.
                        </span>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            </div>

          </div>
          {/* IMMERSIVE HOLOGRAPHIC LIGHTBOX DECK */}
          {lightboxIndex !== null && lightboxImages.length > 0 && (
            <div
              className="lightbox-overlay"
              onKeyDown={handleLightboxKeys}
              onClick={(event) => { if (event.target === event.currentTarget) closeLightbox(); }}
            >
              {/* Lightbox Controls HUD */}
              <div className="lightbox-hud">
                <span className="lightbox-label" role="status" aria-atomic="true">
                  <span className="archive-gallery-status">
                    Screenshot {lightboxIndex + 1} of {lightboxImages.length}
                  </span>
                  <span aria-hidden="true">
                    // UPLINK_SCREEN_VIEW: IMAGE {lightboxIndex + 1} / {lightboxImages.length}
                  </span>
                </span>
                <button
                  onClick={closeLightbox}
                  className="hud-btn lightbox-close-btn" ref={lightboxClose}
                >
                  [ ✕ CLOSE SCREEN ]
                </button>
              </div>

              {/* Lightbox Stage (Image & Slide Arrows) */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="lightbox-stage"
              >
                {/* Left Slide Arrow */}
                {lightboxImages.length > 1 && (
                  <button
                    type="button" aria-label="Previous screenshot"
                    onClick={() => setLightboxIndex(prev => stepImage(prev, -1))}
                    className="lightbox-arrow-btn lightbox-arrow-left"
                  >
                    ◀
                  </button>
                )}

                {/* Central Expanded Image Box */}
                <div className="lightbox-image-box">
                  <img
                    src={lightboxImages[lightboxIndex]}
                    alt={`${activeProject.title}, screenshot ${lightboxIndex + 1}`}
                    className="lightbox-image"
                  />
                </div>

                {/* Right Slide Arrow */}
                {lightboxImages.length > 1 && (
                  <button
                    type="button" aria-label="Next screenshot"
                    onClick={() => setLightboxIndex(prev => stepImage(prev, 1))}
                    className="lightbox-arrow-btn lightbox-arrow-right"
                  >
                    ▶
                  </button>
                )}
              </div>

              {/* Floating Slide Index Indicator */}
              {lightboxImages.length > 1 && (
                <div className="lightbox-dots" role="group" aria-label="Choose a screenshot">
                  {lightboxImages.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Show screenshot ${idx + 1} of ${lightboxImages.length}: ${activeProject.title}`}
                      aria-current={lightboxIndex === idx ? 'true' : undefined}
                      tabIndex={lightboxIndex === idx ? 0 : -1}
                      onClick={() => setLightboxIndex(idx)}
                      className={`lightbox-dot ${lightboxIndex === idx ? 'lightbox-dot--active' : ''}`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </dialog>
      )}
    </div>
  );
}
