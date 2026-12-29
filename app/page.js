'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import './page.css';

import INTERESTS from '../data/interests.json';
import PERSONAL from '../data/personal.json';
import InterestVisuals from '../components/InterestVisuals';
import InterestIconSvg from '../components/InterestIconSvg';
import SocialIconSvg from '../components/SocialIconSvg';
import FeaturedProjects from './FeaturedProjects';

const getBrandColor = (name) => {
  switch (name.toLowerCase()) {
    case 'github': return '#22c55e';
    case 'linkedin': return '#00a2ff';
    case 'x': return '#f3f4f6';
    case 'youtube': return '#ef4444';
    case 'instagram': return '#ec4899';
    case 'facebook': return '#3b82f6';
    default: return '#00f0ff';
  }
};

const getBrandColorRgb = (name) => {
  switch (name.toLowerCase()) {
    case 'github': return '34, 197, 94';
    case 'linkedin': return '0, 162, 255';
    case 'x': return '243, 244, 246';
    case 'youtube': return '239, 68, 68';
    case 'instagram': return '236, 72, 153';
    case 'facebook': return '59, 130, 246';
    default: return '0, 240, 255';
  }
};

export default function AresDashboard() {
  const birthDate = new Date(PERSONAL.birthDate);
  
  const [marsAge, setMarsAge] = useState('15.800 MY');
  const [activeInterest, setActiveInterest] = useState(null);
  const [isMounted, setIsMounted] = useState(false);

  const [activeSlide, setActiveSlide] = useState(0);
  const [interestLightboxImg, setInterestLightboxImg] = useState(null);
  const activeTabRef = useRef(null);

  // Scroll active slide button into view smoothly
  useEffect(() => {
    if (activeTabRef.current) {
      activeTabRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }, [activeSlide]);

  // Set mounted state to prevent hydration mismatches
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Reset slide index when active interest changes
  useEffect(() => {
    setActiveSlide(0);
  }, [activeInterest]);

  // Lock background body scrolling when modal is active
  useEffect(() => {
    if (activeInterest) {
      document.documentElement.classList.add('modal-open');
    } else {
      document.documentElement.classList.remove('modal-open');
    }
    return () => {
      document.documentElement.classList.remove('modal-open');
    };
  }, [activeInterest]);

  // Dynamic Mars Age calculation based on current time - client side only
  useEffect(() => {
    if (!isMounted) return;

    const calculateAge = () => {
      const now = new Date();
      const diffTime = Math.abs(now - birthDate);
      const diffDays = diffTime / (1000 * 60 * 60 * 24);
      
      // Mars orbit is 686.98 Earth Days
      const my = (diffDays / 686.98).toFixed(3);
      setMarsAge(`${my} MY`);
    };
    calculateAge();
    
    // Interval check every minute
    const interval = setInterval(calculateAge, 60000);
    return () => clearInterval(interval);
  }, [isMounted]);

  return (
    <div className="dashboard-main-container">

      {/* THE CENTRAL PROFILE TERMINAL CARD */}
      <div className="dashboard-left-col">
        {/* Terminal Scanline glow overlay */}
        <div className="dashboard-scanline-overlay"></div>

        {/* LEFT PANE: Avatar, Stats, and Social Matrix */}
        <div className="terminal-left-pane">
          {/* Profile Avatar Frame - holographic transparent layout */}
          <div className="profile-avatar-frame">
            <img 
              src={PERSONAL.avatar} 
              alt={`${PERSONAL.name} Profile`} 
              className="profile-avatar-img"
            />
            {/* Subtle Corner Telemetry Accents */}
            <div className="avatar-corner avatar-corner--tl"></div>
            <div className="avatar-corner avatar-corner--tr"></div>
            <div className="avatar-corner avatar-corner--bl"></div>
            <div className="avatar-corner avatar-corner--br"></div>
          </div>

          {/* Core Stats Readout - Dynamic Hydration Gated */}
          <div className="dashboard-stats-readout">
            <div>CITIZEN: <span className="dashboard-stats-value">{PERSONAL.name}</span></div>
            <div>MARS AGE: <span className="dashboard-stats-value">{isMounted ? marsAge : '15.800 MY'}</span></div>
          </div>

          <Link href="/portfolio" className="view-projects-btn">
            View projects
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </Link>

          {/* Complete 6-Link Social Registry Matrix */}
          <div className="dashboard-socials-grid">
            {PERSONAL.socials.map((social) => (
              <a 
                key={social.name}
                href={social.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="social-link-port dashboard-social-link"
                style={{
                  '--brand-color': getBrandColor(social.name),
                  '--brand-color-rgb': getBrandColorRgb(social.name)
                }}
              >
                <span className="social-icon-wrapper">
                  <SocialIconSvg brand={social.name.toLowerCase()} />
                </span>
                <span className="social-name-text">{social.name}</span>
              </a>
            ))}
          </div>
        </div>

        {/* RIGHT PANE: Biography Log and Classified Interests */}
        <div className="terminal-right-pane">
          {/* Biography Block */}
          <div className="dashboard-bio-block">
            <span className="dashboard-section-label">// CITIZEN BIOGRAPHY LOG</span>
            <p className="dashboard-bio-text">
              {PERSONAL.bio}
            </p>
          </div>

          <FeaturedProjects />

          {/* Clickable Interests Mini-Tags (One-Scan Dashboard View) */}
          <div className="dashboard-interests-block">
            <span className="dashboard-section-label">// CLASSIFIED INTEREST REGISTRY</span>
            
            <div className="dashboard-interests-list">
              {INTERESTS.map((interest) => (
                <button
                  key={interest.id}
                  onClick={() => setActiveInterest(interest)}
                  className="bento-interest-card"
                  style={{
                    '--interest-color': interest.themeColor || '#00f0ff',
                    '--interest-bg': interest.themeBg || 'rgba(0, 240, 255, 0.08)',
                  }}
                >
                  {/* Tech corners */}
                  <span className="bento-corner bento-corner--tl"></span>
                  <span className="bento-corner bento-corner--tr"></span>
                  <span className="bento-corner bento-corner--bl"></span>
                  <span className="bento-corner bento-corner--br"></span>

                  {/* Clean inline SVG icon in the top-right */}
                  <div className="bento-card-icon-wrapper">
                    <InterestIconSvg type={interest.id} />
                  </div>
                  <span className="bento-interest-tag">{interest.tag}</span>
                  <span className="bento-chevron">➔</span>
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* FULL-SCREEN IMMERSIVE INTEREST DETAILS MODAL OVERLAY */}
      {activeInterest && (
        <div 
          onClick={() => setActiveInterest(null)}
          className="interest-modal-overlay"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="interest-modal-content"
            style={{ '--dynamic-color': activeInterest.themeColor || '#ff5722' }}
          >
            {/* Modal Header */}
            <div className="interest-modal-header">
              <span className="interest-modal-title">
                // ACTIVE_SECTOR_SYNC: {activeInterest.tag}
              </span>
              <button 
                onClick={() => setActiveInterest(null)}
                className="hud-btn custom-close-btn interest-modal-close"
              >
                [ ✕ CLOSE DECK ]
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="custom-scroll interest-modal-scroll">
              <div className="interest-modal-body">
                
                {/* Description Narrative card */}
                <div className="interest-desc-card">
                  <div className="interest-header-row">
                    <span className="interest-log-label">
                      // DATA DESCRIPTIVE LOG {activeSlide === 0 ? `[ ${activeInterest.tag} OVERVIEW_DECK ]` : `[ DECK_SLIDE 0${activeSlide}/0${activeInterest.slides ? activeInterest.slides.length - 1 : 1} ]`}
                    </span>

                    {/* Dynamic Paging Indicators */}
                    {activeInterest.slides && (
                      <div className="interest-tabs-container">
                        {activeInterest.slides.map((slide, idx) => {
                          const isActive = idx === activeSlide;
                          return (
                            <button
                              key={idx}
                              ref={isActive ? activeTabRef : null}
                              onClick={() => setActiveSlide(idx)}
                              className={`hud-btn interest-tab-btn ${isActive ? 'interest-tab-btn--active' : ''}`}
                              style={isActive ? {
                                borderColor: activeInterest.themeColor,
                                background: activeInterest.themeBg,
                                color: activeInterest.themeColor,
                              } : {}}
                            >
                              [ {slide.label} ]
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="interest-desc-text">
                     {activeInterest.slides && activeInterest.slides[activeSlide] ? (
                       <div>
                         <span className="interest-slide-content">
                           {activeInterest.slides[activeSlide].content}
                         </span>
                         
                         {/* Sub-slides back button */}
                         {activeSlide > 0 && (

                           <div className="interest-back-row">
                             <button
                               onClick={() => setActiveSlide(0)}
                               className="hud-btn interest-back-btn"
                             >
                               [ ↩ BACK TO OVERVIEW ]
                             </button>
                           </div>
                         )}
                       </div>
                     ) : (
                       <span>{activeInterest.desc}</span>
                     )}
                  </div>
                </div>

                  {/* Tactical SVG Graphic Canvas */}
                  <div>
                  <span className="interest-visual-label">// VISUAL CORE GRAPHIC</span>
                  
                  <InterestVisuals svgType={activeInterest.slides?.[activeSlide]?.svgType} />

                </div>

                {/* Embedded YouTube Transmission Deck */}
                {activeInterest.slides?.[activeSlide]?.embed === 'youtube_playlist' && (
                  <div className="interest-youtube-card">
                    <span className="interest-youtube-label">// TRANSMISSION DECK // PLAYLIST EMBED</span>
                    <div 
                      className="interest-youtube-ratio"
                      style={{ border: `1.5px solid ${activeInterest.themeColor || 'rgba(255, 179, 0, 0.3)'}`, boxShadow: `0 0 15px ${activeInterest.themeColor ? activeInterest.themeColor + '33' : 'rgba(255, 179, 0, 0.12)'}` }}
                    >
                      <iframe
                        src={activeInterest.slides?.[activeSlide]?.embedUrl || "https://www.youtube.com/embed/videoseries?list=PL3IqUVH23uWxWTt4bWtFqcBu7BooiWXpf"}
                        title={`${activeInterest.title} Playlist`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="interest-youtube-frame"
                      ></iframe>
                    </div>

                  </div>
                )}

                {/* Photo Transmission Card */}
                {activeInterest.slides?.[activeSlide]?.image && (
                  <div 
                    className="interest-photo-card" 
                    style={{ 
                      borderColor: activeInterest.themeColor || 'rgba(0, 210, 255, 0.4)',
                      boxShadow: `0 0 15px ${activeInterest.themeColor ? activeInterest.themeColor + '22' : 'rgba(0, 210, 255, 0.12)'}`
                    }}
                  >
                    <span className="interest-photo-label" style={{ color: activeInterest.themeColor || '#00d2ff' }}>
                      {activeInterest.slides[activeSlide].imageLabel || '// PHOTO TRANSMISSION'}
                    </span>
                    <div 
                      className="interest-photo-frame"
                      onClick={() => setInterestLightboxImg({
                        src: activeInterest.slides[activeSlide].image,
                        caption: activeInterest.slides[activeSlide].imageCaption,
                        label: activeInterest.slides[activeSlide].imageLabel
                      })}
                    >
                      <img 
                        src={activeInterest.slides[activeSlide].image} 
                        alt={activeInterest.slides[activeSlide].imageCaption || 'Interest Photo'} 
                        className="interest-photo-img"
                      />
                      <div className="interest-photo-zoom-hint" style={{ borderColor: activeInterest.themeColor || '#00d2ff', color: activeInterest.themeColor || '#00d2ff' }}>
                        <span>🔍 CLICK TO EXPAND</span>
                      </div>
                    </div>
                    {activeInterest.slides[activeSlide].imageCaption && (
                      <div className="interest-photo-caption">
                        {activeInterest.slides[activeSlide].imageCaption}
                      </div>
                    )}
                  </div>
                )}

              </div>
            </div>

          </div>
        </div>
      )}

      {/* Interest Photo Full-Res Lightbox */}
      {interestLightboxImg && (
        <div className="lightbox-overlay" onClick={() => setInterestLightboxImg(null)}>
          <div className="lightbox-hud">
            <div className="lightbox-label" style={{ color: activeInterest?.themeColor || '#00d2ff' }}>
              {interestLightboxImg.label || '// PHOTO TRANSMISSION // FULL_RES_VIEW'}
            </div>
            <button className="hud-btn lightbox-close-btn" onClick={() => setInterestLightboxImg(null)}>
              [ CLOSE ]
            </button>
          </div>
          <div className="lightbox-stage" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-image-box" style={{ borderColor: activeInterest?.themeColor || '#00d2ff' }}>
              <img
                src={interestLightboxImg.src}
                alt={interestLightboxImg.caption || 'Interest Photo'}
                className="lightbox-image"
              />
            </div>
          </div>
          {interestLightboxImg.caption && (
            <div style={{ marginTop: '16px', fontFamily: 'var(--font-tech), monospace', fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.7)', letterSpacing: '0.5px', textAlign: 'center' }}>
              {interestLightboxImg.caption}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
