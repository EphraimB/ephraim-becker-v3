import CloseButton from '../../components/CloseButton';
import { BicycleIcon, LocationIcon } from '../../components/IslandIcons';
import { useMarsTime } from '../../components/SolClock';

// Earlier versions of the site's parts, with the words and colors they had in its git history.
// Nothing here follows the current site. The rack's older style is in history.css, on top of Rack.js.

function OldClock() {
  const time = useMarsTime();
  return (
    <div className="museum-prop old-clock">
      ARES CITY TIME: {time?.year ?? '––'} / {time?.sol ?? '––'} / {time?.fractionDigits ?? '––––'}
    </div>
  );
}

function TacticalMap() {
  return (
    <>
      <div className="old-tab"><i />ARES CITY MUSEUM <span>➔</span></div>
      <div className="old-drawer">
        <b className="old-drawer-close">[ ✕ CLOSE TACTICAL MAP ]</b>
        <div className="old-drawer-bar"><span>NAV_CONSOLE</span><span>[ TARGET: ARES_SYSTEM ]</span></div>
        <section>
          <em>ACTIVE NEXUS // CITIZEN SUITE</em>
          <strong>CITIZEN SUITE<em>[➔ CYCLE]</em></strong>
          2km cycle from ARES CITY MUSEUM (6m 34s bike lane transit)
        </section>
        <section>
          <em>SECTOR 01 // PORTFOLIO</em>
          <strong>PORTFOLIO ARCHIVES<em>[➔ CYCLE]</em></strong>
          6.4km cycle from ARES CITY MUSEUM (21m 18s bike lane transit)
        </section>
        <section data-here="">
          <em>COLONY HISTORY // MUSEUM</em>
          <strong>ARES CITY MUSEUM<em>[📍 CURRENT LOCATION]</em></strong>
          CURRENT SECTOR / ACTIVE NEXUS
        </section>
      </div>
    </>
  );
}

function SignpostIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M12 1.4v21.2M8.7 22.6h6.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5.2 2.9h13.3L21.6 5l-3.1 2.1H5.2ZM18.8 8.8H5.5L2.4 10.9 5.5 13h13.3ZM5.2 14.7h13.3l3.1 2.1-3.1 2.1H5.2Z"
        fill="currentColor" stroke="#66372e" strokeWidth="1.1" strokeLinejoin="round" paintOrder="stroke" />
    </svg>
  );
}

// The header before the city view, and the list its signpost opened.
function Signpost() {
  return (
    <div className="museum-prop old-signpost">
      <div className="old-header">
        <i />
        <p><LocationIcon /><span>Ares City Museum<small>Current location</small></span></p>
        <b><SignpostIcon />Where to?</b>
      </div>
      <div className="old-list">
        <strong>Where to?</strong>
        <section>Citizen Suite<small><BicycleIcon /><span>6 min 34 sec<br />2 km</span></small></section>
        <section>Portfolio Archives<small><BicycleIcon /><span>21 min 18 sec<br />6.4 km</span></small></section>
        <section data-here="">Ares City Museum<small>Current location</small></section>
      </div>
    </div>
  );
}

// The same window twice: how it looks today, then with its old labels.
function InterestsWindow() {
  return (
    <div className="museum-prop old-window">
      <div className="old-window-today">
        <header><h3>Interests</h3><CloseButton label="Close" tabIndex={-1} /></header>
        <div><span>Music</span><span>Biking</span><span>Traveling</span><span>Trains</span></div>
        <span className="old-window-pill">Back to overview</span>
      </div>
      <div className="old-window-before">
        <header><h3>{'// CLASSIFIED INTEREST REGISTRY'}</h3><kbd>[ ✕ CLOSE DECK ]</kbd></header>
        <div><span>MUSIC</span><span>BIKING</span><span>TRAVEL</span><span>TRAINS</span></div>
        <kbd>[ ↩ BACK TO OVERVIEW ]</kbd>
      </div>
    </div>
  );
}

function FlipCard() {
  return (
    <div className="museum-prop old-flip">
      <div>
        <section>
          <span className="old-chip">WEB DEVELOPMENT</span>
          <h3>Budgeting app</h3>
          <p>A web app where you can input all your habits and generate future transactions for any date range based on those habits.</p>
          <kbd>[ FLIP FOR DETAILS 🔄 ]</kbd>
        </section>
        <section>
          <h3>IMPLEMENTATION DETAILS</h3>
          <p>I decided to make a budgeting app so I can know how much money I would have at any date.</p>
          <kbd>[ RETURN 🔄 ]</kbd>
        </section>
      </div>
    </div>
  );
}

const gridCards = [
  ['🤖 VIBE CODED WITH AI', 'Galaxy Life', 'An immersive 3D space travel and planetary survival simulator.'],
  ['WEB DEVELOPMENT', 'Budgeting app', 'A web app where you can input all your habits and generate future transactions.'],
  ['3D MODELING', 'Beaming video', 'A transporter beaming video modeled and rendered in Blender.'],
];

function CardGrid() {
  return (
    <div className="museum-prop old-grid">
      <div className="old-filters">
        <div><b>SECTOR ARCHIVE KEYWORD SEARCH</b><span>🔍 Search titles, descriptions...</span></div>
        <div><b>SECTOR CLASSIFICATION</b><span>ALL ▼</span></div>
        <div><b>DEVELOPMENT TYPE</b><span><i>ALL</i><i>AI</i><i>HAND-CODED</i></span></div>
      </div>
      <div className="old-cards">
        {gridCards.map(([chip, title, description], index) => (
          <article key={title} data-ai={index === 0 || undefined}>
            <span className="old-chip">{chip}</span>
            <h3>{title}</h3>
            <p>{description}</p>
            <kbd>[ ACTIVATE HOLOGRAM ⚡ ]</kbd>
          </article>
        ))}
      </div>
    </div>
  );
}

// The window a card opened, with the words it had for Galaxy Life.
function OldHologram({ ready }) {
  return (
    <div className="museum-prop old-hologram">
      <header><b>Web development</b><span className="old-chip">🤖 VIBE CODED WITH AI</span><CloseButton label="Close" tabIndex={-1} /></header>
      <div>
        <section>
          <h4>VISUAL MEDIA COMPONENT</h4>
          <div className="old-shots">
            {[1, 2, 3, 4].map((shot) => (
              <figure key={shot}>
                {ready && <img src={`/projects/galaxy-life-${shot}.webp`} alt="" />}
                <figcaption>Screenshot {shot}</figcaption>
              </figure>
            ))}
          </div>
          <div className="old-dates"><p><small>COMMENCED</small>2026-04-10</p><p><small>COMPLETED</small>2026-04-12</p></div>
        </section>
        <section>
          <h3>Galaxy Life</h3>
          <p className="old-description">
            <small>SYSTEM DESCRIPTION</small>
            An interactive 3D space travel and planetary survival simulator. Your webcam tracks your face, and the cockpit view moves with you.
          </p>
          <h4>DEVELOPMENT DETAILS &amp; CHALLENGES</h4>
          <p>My futuristic cockpit won 1st Place for UI Design at the Adelphi University AI Society Hackathon. I vibe coded the app with AI in just 2 hours, then improved it over the weekend.</p>
          <h4>WHAT I TOOK AWAY</h4>
          <p>AI helped me build complex 3D graphics and computer vision solo, and fast.</p>
        </section>
      </div>
    </div>
  );
}

export default function History({ ready }) {
  return (
    <>
      <OldClock />
      <TacticalMap />
      <Signpost />
      <InterestsWindow />
      <FlipCard />
      <CardGrid />
      <OldHologram ready={ready} />
    </>
  );
}
