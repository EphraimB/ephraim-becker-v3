'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';

import PROJECTS from '../../data/projects.json';
import { filterProjects } from '../../lib/portfolio-search';
import { updatePortfolioCriteria, usePortfolioCriteria } from '../../lib/use-portfolio-criteria';
import './styles.css';
import ProjectHologram from './ProjectHologram';
import SlateRack from './SlateRack';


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
  const opener = useRef(null);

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

  const criteria = usePortfolioCriteria();
  const entries = filterProjects(criteria);

  function openProject(project, trigger) {
    opener.current = trigger;
    const url = new URL(window.location.href);
    url.searchParams.set('project', String(project.id));
    window.history.pushState(null, '', url);
    setActiveProject(project);
  }

  function closeProject() {
    setActiveProject(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has('project')) {
      url.searchParams.delete('project');
      window.history.replaceState(null, '', url);
    }
  }

  return (
    <div className="citizen-card-shell portfolio-shell page-scroll">
      <Suspense fallback={null}>
        <LinkedProject onSelect={setActiveProject} />
      </Suspense>
      {/* Walking Transit Sweeper Overlays */}
      <div className="walking-motion-overlay portfolio-walking-overlay"></div>

      {/* Bubbly floating content area */}
      <div className={`walking-content-container ${transitState} portfolio-content-container`}>

        <h2 className="island-visually-hidden">Projects by Ephraim Becker</h2>

        <SlateRack criteria={criteria} entries={entries} onOpen={openProject} />

        {entries.length === 0 && (
          <div className="portfolio-empty-state">
            <span className="portfolio-empty-icon">🛰️</span>
            <h3 className="portfolio-empty-title">No slates found</h3>
            <p className="portfolio-empty-desc">I don’t have a slate for that. Try another search, or look through the whole rack.</p>
            <button type="button" className="slate-action" onClick={() => updatePortfolioCriteria({})}>Show every slate</button>
          </div>
        )}

      </div>

      {activeProject && (
        <ProjectHologram key={activeProject.id} project={activeProject} opener={opener} onClose={closeProject} />
      )}
    </div>
  );
}
