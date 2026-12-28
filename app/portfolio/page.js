'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

import PROJECTS from '../../data/projects.json';
import { filterProjects } from '../../lib/portfolio-search';
import { usePortfolioCriteria } from '../../lib/use-portfolio-criteria';
import './styles.css';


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

export default function PortfolioDome() {
  const [transitState, setTransitState] = useState('slide-active');
  const [activeProject, setActiveProject] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [downloadDropdownOpen, setDownloadDropdownOpen] = useState(false);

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

  const criteria = usePortfolioCriteria();
  const sortedProjects = filterProjects(criteria).map(({ project }) => project);

  function openProject(project) {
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
          <h3 className="portfolio-info-heading">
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

          <div className="portfolio-grid-deck">
            {sortedProjects.length === 0 ? (
              <div className="portfolio-empty-state">
                <span className="portfolio-empty-icon">🛰️</span>
                <h4 className="portfolio-empty-title">NO PROJECTS MATCHED SECTOR QUERY</h4>
                <p className="portfolio-empty-desc">
                  Try another search or clear a filter in the Dynamic Island.
                </p>
              </div>
            ) : (
              sortedProjects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => openProject(project)}
                  className={`project-card ${project.vibeCoded ? 'vibe-coded-card' : ''}`}
                >
                  <div>
                    <div className="project-card-header">
                      <span className="project-card-category">
                        {project.category.toUpperCase()}
                      </span>
                      {project.vibeCoded && (
                        <span className="badge-vibe-coded">
                          🤖 VIBE CODED WITH AI
                        </span>
                      )}
                    </div>

                    <h4 className="project-card-title">
                      <button type="button" className="project-title-button">{project.title}</button>
                    </h4>

                    <p className="project-card-desc">
                      {project.description}
                    </p>
                  </div>

                  <div>
                    <div className="project-card-techs">
                      {project.technologies.slice(0, 3).map((tech, idx) => (
                        <span key={idx} className="project-tech-chip">
                          {tech}
                        </span>
                      ))}
                    </div>
                    <div className="project-card-meta">
                      <span className="project-card-date">
                        {project.finished || "Active"}
                      </span>
                      <span className="project-card-cta">
                        [ ACTIVATE HOLOGRAM ⚡ ]
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>

      </div>

      {/* FULL-SCREEN IMMERSIVE HOLOGRAPHIC MODAL OVERLAY */}
      {activeProject && (
        <div
          className="portfolio-modal-overlay"
          onClick={closeProject}
        >
          <div
            className="portfolio-modal-content"
            onClick={(e) => e.stopPropagation()} // Prevent closing on click inside content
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
                className="hud-btn portfolio-modal-close"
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
                      <div className={`modal-gallery-grid ${activeProject.images ? 'modal-gallery-grid--multi' : ''}`}>
                        {activeProject.images ? (
                          activeProject.images.slice(0, 4).map((img, idx) => {
                            const isLastVisible = idx === 3;
                            const hasMore = activeProject.images.length > 4;
                            const remainingCount = activeProject.images.length - 3;

                            return (
                              <div
                                key={idx}
                                onClick={() => setLightboxIndex(idx)}
                                className="gallery-thumbnail"
                              >
                                <img
                                  src={img}
                                  alt={`${activeProject.title} screenshot ${idx + 1}`}
                                  className="gallery-thumb-img"
                                />
                                {isLastVisible && hasMore && (
                                  <div className="gallery-thumbnail-overlay">
                                    <span className="gallery-overlay-count">+{remainingCount}</span>
                                    <span className="gallery-overlay-text">more screenshots</span>
                                  </div>
                                )}
                                <div className="gallery-thumb-label">
                                  {isLastVisible && hasMore ? '[ VIEW ALL SCREENSHOTS 🔍 ]' : `[ EXPAND SCREENSHOT ${idx + 1} 🔍 ]`}
                                </div>
                              </div>
                            );
                          })
                        ) : activeProject.image ? (
                          <div
                            onClick={() => setLightboxIndex(0)}
                            className="gallery-thumbnail gallery-thumbnail--single"
                          >
                            <img
                              src={activeProject.image}
                              alt={activeProject.title}
                              className="gallery-single-img"
                            />
                            <div className="gallery-thumb-label">
                              [ EXPAND SCREENSHOT 🔍 ]
                            </div>
                          </div>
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
                    <h3 className="modal-project-title">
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
        </div>
      )}



      {/* IMMERSIVE HOLOGRAPHIC LIGHTBOX DECK */}
      {lightboxIndex !== null && lightboxImages.length > 0 && (
        <div
          className="lightbox-overlay"
          onClick={() => setLightboxIndex(null)}
        >
          {/* Lightbox Controls HUD */}
          <div className="lightbox-hud">
            <span className="lightbox-label">
              // UPLINK_SCREEN_VIEW: IMAGE {lightboxIndex + 1} / {lightboxImages.length}
            </span>
            <button
              onClick={() => setLightboxIndex(null)}
              className="hud-btn lightbox-close-btn"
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
                onClick={() => setLightboxIndex(prev => (prev === 0 ? lightboxImages.length - 1 : prev - 1))}
                className="lightbox-arrow-btn lightbox-arrow-left"
              >
                ◀
              </button>
            )}

            {/* Central Expanded Image Box */}
            <div className="lightbox-image-box">
              <img
                src={lightboxImages[lightboxIndex]}
                alt={`${activeProject.title} expanded view`}
                className="lightbox-image"
              />
            </div>

            {/* Right Slide Arrow */}
            {lightboxImages.length > 1 && (
              <button
                onClick={() => setLightboxIndex(prev => (prev === lightboxImages.length - 1 ? 0 : prev + 1))}
                className="lightbox-arrow-btn lightbox-arrow-right"
              >
                ▶
              </button>
            )}
          </div>

          {/* Floating Slide Index Indicator */}
          {lightboxImages.length > 1 && (
            <div className="lightbox-dots">
              {lightboxImages.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(idx);
                  }}
                  className={`lightbox-dot ${lightboxIndex === idx ? 'lightbox-dot--active' : ''}`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
