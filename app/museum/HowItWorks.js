import { useEffect, useState } from 'react';
import { BicycleIcon, bikingTrip } from '../../components/DynamicIsland';
import { Cyclist, Lane, Skyline } from '../../components/IslandRide';
import NavIconSvg from '../../components/NavIconSvg';
import { useMarsTime } from '../../components/SolClock';
import { citySectors } from '../../lib/city-navigation';
import { getMarsTime } from '../../lib/mars-time.mjs';
import { projectIndex, projectMarks } from '../../lib/portfolio-search';
import MakersMark from '../portfolio/MakersMark';
import Rack from './Rack';
import { stops } from './stops';

const HERE = '/museum';
const elsewhere = citySectors.filter(({ route }) => route !== HERE);

// Where each sector sits on city-map.webp. A sector without a spot isn't on the map.
// On a phone, `--phone-shift` moves a sign near the edge back onto the screen. Without it, the sign is centered.
const mapSpots = {
  '/museum': { left: '73.5%', top: '48%', '--phone-shift': '-74%' },
  '/': { left: '52%', top: '39%' },
  '/portfolio': { left: '25%', top: '46.5%', '--phone-shift': '-28%' },
};

// One project for each way of making them: by hand, with AI, and both.
const examples = [['hand'], ['ai'], ['hand', 'ai']]
  .map((made) => projectIndex.find(({ project }) => [project.made ?? []].flat().join() === made.join())?.project)
  .filter(Boolean);

// The clock's first version, which split the sol into 24 hours.
function OldHours({ running }) {
  const [time, setTime] = useState(null);

  useEffect(() => {
    if (!running) return;
    const update = () => {
      const seconds = Math.floor(getMarsTime(Date.now()).solFraction * 86_400);
      setTime([seconds / 3600, seconds / 60 % 60, seconds % 60]
        .map((part) => String(Math.floor(part)).padStart(2, '0')).join(':'));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [running]);

  return <div className="museum-dial-hours"><b>{time ?? '––:––:––'}</b><small>Hours, minutes<br />and seconds</small></div>;
}

function Dial({ scene }) {
  const time = useMarsTime();

  return (
    <div className="museum-prop museum-dial" style={{ '--day': time ? Math.round(time.solFraction * 100) : 0 }}>
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="48.5" />
        <circle className="museum-dial-day" cx="50" cy="50" r="48.5" pathLength="100" />
      </svg>
      <div className="museum-dial-year"><b>{time?.year ?? '––'}</b><small>Mars year</small></div>
      <div className="museum-dial-sol"><b>{time?.sol ?? '––'}</b><small>Sol</small></div>
      <div className="museum-dial-part"><b>{time?.fractionDigits ?? '––––'}</b><small>Part of the sol<br />that has passed</small></div>
      <OldHours running={scene === 'clock-idea'} />
    </div>
  );
}

// The signpost's own list, enlarged.
function Destinations() {
  return (
    <div className="museum-prop museum-destinations">
      <strong>Where to?</strong>
      <div>
        {citySectors.map(({ route, title, icon }) => {
          const trip = bikingTrip(HERE, route);
          return (
            <div key={route} data-here={route === HERE || undefined}>
              <span className="museum-destination-icon"><NavIconSvg type={icon} /></span>
              {title}
              {trip
                ? <small><BicycleIcon /><span>{trip.duration}<br />{trip.distance}</span></small>
                : <small>Current location</small>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CityMap() {
  return (
    <div className="museum-map">
      <div className="museum-map-land">
        <svg viewBox="0 0 900 900">
          <path d="M656 486C610 452 560 420 480 396" />
          <path d="M656 486C560 540 470 575 372 540S260 480 204 452" />
        </svg>
        {[HERE, ...elsewhere.map(({ route }) => route)].filter((route) => mapSpots[route]).map((route, index) => {
          const trip = bikingTrip(HERE, route);
          return (
            <div key={route} className="museum-pin" data-here={route === HERE || undefined}
              style={{ ...mapSpots[route], '--order': index }}>
              {citySectors.find((sector) => sector.route === route).title}
              <small>{trip ? `${trip.duration} · ${trip.distance}` : 'You are here'}</small>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Ride() {
  const [destination] = elsewhere;
  const trip = bikingTrip(HERE, destination.route);

  return (
    <div className="museum-ride">
      <div className="museum-ride-city"><Skyline /><Lane /></div>
      <div className="museum-ride-bike"><Cyclist /></div>
      <p><small>Cycling to</small>{destination.title}<small>{trip.distance} · {trip.duration}</small></p>
    </div>
  );
}

function PlainText() {
  return (
    <div className="museum-plain">
      <h2>Ares City Museum</h2>
      <ul>{citySectors.map(({ route, title }) => <li key={route}><u>{title}</u></li>)}</ul>
      {stops.filter(({ exhibit }) => exhibit === 0).map(({ scene, title, text }) => (
        <div key={scene}><h3>{title}</h3><p>{text}</p></div>
      ))}
    </div>
  );
}

function Marks() {
  return (
    <div className="museum-prop museum-list museum-made">
      {examples.map((project, index) => (
        <div key={project.id} style={{ '--order': index }}>
          <span>{project.title}<small>{projectMarks(project).length > 1 ? 'Both' : projectMarks(project)[0].label}</small></span>
          {projectMarks(project).map(({ made }) => <MakersMark key={made} made={made} />)}
        </div>
      ))}
    </div>
  );
}

export default function HowItWorks({ scene }) {
  return (
    <>
      <CityMap />
      <Destinations />
      <Dial scene={scene} />
      <Ride />
      <PlainText />
      <Rack />
      <Marks />
    </>
  );
}
