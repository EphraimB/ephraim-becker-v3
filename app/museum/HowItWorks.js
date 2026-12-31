import { useEffect, useState } from 'react';
import { CityGround, CityStops, spotOf } from '../../components/CityView';
import { Cyclist, Lane, Skyline } from '../../components/IslandRide';
import { useMarsTime } from '../../components/SolClock';
import { bikingTrip, citySectors, sectorsFromWest } from '../../lib/city-navigation';
import { getMarsTime } from '../../lib/mars-time.mjs';
import { projectIndex, projectMarks } from '../../lib/portfolio-search';
import MakersMark from '../portfolio/MakersMark';
import { useTurns } from './motion';
import Rack from './Rack';
import { stops } from './stops';

const HERE = '/museum';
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

// The real city view, made smaller so the label doesn't cover it. It starts from the museum, where the visitor is.
function StepBack({ scene, stage }) {
  // It has a preview of every page, so it loads a stop early and goes away afterward.
  if (!['clock-idea', 'where-to', 'ride'].includes(scene)) return null;

  return (
    <div className="museum-city city" data-zoom={stage === 'above' ? 'above' : 'landing'}
      style={{ '--places': sectorsFromWest.length, '--focus': spotOf(HERE) }}>
      <CityGround />
      <CityStops here={HERE} />
    </div>
  );
}

const destination = citySectors.find(({ route }) => route !== HERE);
const trip = bikingTrip(HERE, destination.route);

function Ride({ running }) {
  const passed = useTurns(running, trip.minutes, 900);

  return (
    <div className="museum-ride">
      <div className="museum-ride-city"><Skyline /><Lane /></div>
      <div className="museum-ride-bike"><Cyclist /></div>
      <p><small>Cycling to</small>{destination.name}<small>{trip.minutes - passed} min left · {trip.distance}</small></p>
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

export default function HowItWorks({ scene, stage }) {
  return (
    <>
      <StepBack scene={scene} stage={stage} />
      <Dial scene={scene} />
      <Ride running={scene === 'ride'} />
      <PlainText />
      <Rack />
      <Marks />
    </>
  );
}
