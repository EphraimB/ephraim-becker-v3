import { useEffect, useState } from 'react';
import personal from '../../data/personal.json';
import { useTurns, wantsLessMotion } from './motion';

// What came before Ares City, going back in time: its first plan, the website that was going to be version three,
// and the two older websites, which cover the whole page. The words, colors and pictures are from their own code.
// The first website was very personal, so only its topics are here. Its entries stay private.

const IMAGES = '/assets/images/museum';

// The first website's own icons
const icons = {
  home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  timeline: 'M23,8c0,1.1-0.9,2-2,2c-0.18,0-0.35-0.02-0.51-0.07l-3.56,3.55C16.98,13.64,17,13.82,17,14c0,1.1-0.9,2-2,2s-2-0.9-2-2 c0-0.18,0.02-0.36,0.07-0.52l-2.55-2.55C10.36,10.98,10.18,11,10,11s-0.36-0.02-0.52-0.07l-4.55,4.56C4.98,15.65,5,15.82,5,16 c0,1.1-0.9,2-2,2s-2-0.9-2-2s0.9-2,2-2c0.18,0,0.35,0.02,0.51,0.07l4.56-4.55C8.02,9.36,8,9.18,8,9c0-1.1,0.9-2,2-2s2,0.9,2,2 c0,0.18-0.02,0.36-0.07,0.52l2.55,2.55C14.64,12.02,14.82,12,15,12s0.36,0.02,0.52,0.07l3.55-3.56C19.02,8.35,19,8.18,19,8 c0-1.1,0.9-2,2-2S23,6.9,23,8z',
  sentiment: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm0-3.5c.73 0 1.39.19 1.97.53.12-.14.86-.98 1.01-1.14-.85-.56-1.87-.89-2.98-.89-1.11 0-2.13.33-2.99.88.97 1.09.01.02 1.01 1.14.59-.33 1.25-.52 1.98-.52z M14 9.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0zM7 9.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0z',
  code: 'M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z',
  link: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
  info: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
  login: 'M11,7L9.6,8.4l2.6,2.6H2v2h10.2l-2.6,2.6L11,17l5-5L11,7z M20,19h-8v2h8c1.1,0,2-0.9,2-2V5c0-1.1-0.9-2-2-2h-8v2h8V19z',
  school: 'M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z',
  paid: 'M12,2C6.48,2,2,6.48,2,12s4.48,10,10,10s10-4.48,10-10S17.52,2,12,2z M12.88,17.76V19h-1.75v-1.29 c-0.74-0.18-2.39-0.77-3.02-2.96l1.65-0.67c0.06,0.22,0.58,2.09,2.4,2.09c0.93,0,1.98-0.48,1.98-1.61c0-0.96-0.7-1.46-2.28-2.03 c-1.1-0.39-3.35-1.03-3.35-3.31c0-0.1,0.01-2.4,2.62-2.96V5h1.75v1.24c1.84,0.32,2.51,1.79,2.66,2.23l-1.58,0.67 c-0.11-0.35-0.59-1.34-1.9-1.34c-0.7,0-1.81,0.37-1.81,1.39c0,0.95,0.86,1.31,2.64,1.9c2.4,0.83,3.01,2.05,3.01,3.45 C15.9,17.17,13.4,17.67,12.88,17.76z',
};
const Icon = ({ name }) => <svg viewBox="0 0 24 24"><path d={icons[name]} /></svg>;

function FirstPlan() {
  return (
    <div className="museum-prop early-plan">
      <h3># Mars Habitat OS</h3>
      <p>Each page = one physical room in a Mars base</p>
      <ul>
        <li><b>Command Center</b>main system overview</li>
        <li><b>Life Support</b>oxygen and pressure</li>
        <li><b>Communications</b>messages and logs</li>
        <li><b>Habitat Quarters</b>personal space</li>
      </ul>
    </div>
  );
}

// Where each place sits on city-map.webp. The first one is where the visitor is.
// On a phone, `--phone-shift` moves a sign near the edge back onto the screen. Without it, the sign is centered.
const mapPins = [
  ['Ares City Museum', 'You are here', { left: '73.5%', top: '48%', '--phone-shift': '-74%' }],
  ['Citizen Suite', '7 min · 2 km', { left: '52%', top: '39%' }],
  ['Portfolio Archives', '21 min · 6.4 km', { left: '25%', top: '46.5%', '--phone-shift': '-28%' }],
];

function CityMap() {
  return (
    <div className="museum-map">
      <div className="museum-map-land">
        <svg viewBox="0 0 900 900">
          <path d="M656 486C610 452 560 420 480 396" />
          <path d="M656 486C560 540 470 575 372 540S260 480 204 452" />
        </svg>
        {mapPins.map(([title, trip, spot], index) => (
          <div key={title} className="museum-pin" data-here={index === 0 || undefined} style={{ ...spot, '--order': index }}>
            {title}<small>{trip}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

// One Docker container for each part of the first website. Only the budgeting app got built.
const containers = [
  ['Timeline', 'timeline'], ['Everyday Life', 'sentiment'], ['College Life', 'school'],
  ['Projects', 'code'], ['Resources', 'link'], ['Budgeting', 'paid'],
];
const COMMITS = 4481;

function MegaPlan({ counting, ready }) {
  const [commits, setCommits] = useState(0);

  useEffect(() => {
    if (!counting) return;
    if (wantsLessMotion()) {
      setCommits(COMMITS);
      return;
    }
    setCommits(0);
    let step = 0;
    let timer = setTimeout(function count() {
      step++;
      setCommits(Math.round(COMMITS * (1 - (1 - step / 40) ** 2)));
      if (step < 40) timer = setTimeout(count, 60);
    }, 700);
    return () => clearTimeout(timer);
  }, [counting]);

  return (
    <div className="museum-prop early-mega">
      <ul>
        {containers.map(([name, icon], index) => (
          <li key={name} style={{ '--order': index }}><Icon name={icon} />{name}</li>
        ))}
      </ul>
      <article>
        <header>
          <img src={ready ? `${IMAGES}/budgeting-logo.webp` : undefined} alt="" />
          Budgeting <span>Example amounts</span>
        </header>
        <div className="early-mega-rows">
          <div><span>Date</span><span>Title</span><span>Amount</span><span>Balance</span></div>
          <div data-income=""><span>April 5</span><span>Paycheck</span><span>$400.00</span><span>$500.00</span></div>
          <div><span>April 8</span><span>Groceries</span><span>$-60.00</span><span>$440.00</span></div>
          <div><span>April 12</span><span>Dinner</span><span>$-12.00</span><span>$428.00</span></div>
        </div>
        <footer><b>{commits.toLocaleString('en-US')}</b> commits, by myself</footer>
      </article>
    </div>
  );
}

// The second website counted my age in pi, with a birthday every 3.14 years.
const birth = Date.parse(`${personal.birthDate}T12:00`); // From noon, so a birthday doesn't land on the day before
const PI_YEARS = Math.PI * 365.2425 * 86_400_000;
const piBirthday = (count) => `${count}π — ${new Date(birth + count * PI_YEARS).toLocaleDateString('en-US', { dateStyle: 'medium' })}`;

function SecondSite({ ready }) {
  const [age, setAge] = useState(null);

  useEffect(() => {
    if (ready) setAge((Date.now() - birth) / PI_YEARS);
  }, [ready]);

  // The dates depend on the visitor's time zone, so they wait for the browser too
  const inPi = age === null ? '––' : `${(Math.floor(age * 1000) / 1000).toFixed(3)}π`;
  const birthdays = age === null ? [] : [Math.floor(age), Math.floor(age) + 1];

  return (
    <div className="early-site early-second" data-ready={ready || undefined}>
      <div className="early-bar">
        <svg viewBox="0 0 24 24"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" /></svg>
        <span>Ephraim Becker</span>
      </div>
      <div className="early-pane early-profile">
        <img src={ready ? `${IMAGES}/old-photo.webp` : undefined} alt="" />
        <h3>Ephraim Becker</h3>
        <div>
          <div className="early-pane"><b>Age</b>{inPi}</div>
          <div className="early-pane"><b>Location</b>New York</div>
          <div className="early-pane">
            <b>Interests</b>
            <span>Technology</span><span>Sci-fi/fantasy movies</span><span>Music</span><span>Biking</span>
          </div>
        </div>
      </div>
      <div className="early-pane early-pi" style={{ '--toward-next-pi': (age ?? 0) % 1 * 100 }}>
        <svg><rect x="3" y="3" rx="8" pathLength="100" /></svg>
        <b>Age</b>
        <strong>{inPi}</strong>
        {birthdays.map((count) => <span key={count}>{piBirthday(count)}</span>)}
      </div>
    </div>
  );
}

const wheelIcons = ['home', 'timeline', 'sentiment', 'code', 'link', 'info', 'login'];
const SLICE = 2 * Math.PI / wheelIcons.length;
// Rounded so the server and the browser write the same path
const wheelPoint = (radius, angle) => `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`;

function Slice({ index, ...props }) {
  const middle = index * SLICE - Math.PI / 2;
  const from = middle - SLICE / 2;
  const to = middle + SLICE / 2;
  return (
    <g {...props}>
      <path d={`M${wheelPoint(75, from)}L${wheelPoint(148, from)}A148 148 0 0 1 ${wheelPoint(148, to)}L${wheelPoint(75, to)}A75 75 0 0 0 ${wheelPoint(75, from)}Z`} />
      <path transform={`translate(${wheelPoint(112, middle)}) scale(1.5) translate(-12 -12)`} d={icons[wheelIcons[index]]} />
    </g>
  );
}

// The parts of the first website, and the slice of the wheel each one was under
const lifeParts = [['Timeline', 'timeline', 1], ['Everyday Life', 'sentiment', 2], ['College Life', 'school', 2], ['Budgeting', 'paid', 6]];

// A day of the budget. Each job has its schedule as cron read it and the hour that comes to.
const jobs = [
  { name: 'Paycheck', amount: 400, cron: '0 5 15 6 *', hour: 5 },
  { name: 'Wishlist', amount: -60, cron: '0 8 15 6 *', hour: 8 },
  { name: 'Dinner', amount: -12, cron: '0 17 * * 3', hour: 17 },
];
const dayStart = { hour: 3, balance: 100 };
const dayEnd = { hour: 20, balance: 428 };

function Budget({ running }) {
  const [{ hour, balance }, setNow] = useState(dayStart);

  useEffect(() => {
    if (!running) return;
    if (wantsLessMotion()) {
      setNow(dayEnd);
      return;
    }
    let timer;
    const tick = (now) => {
      const job = jobs.find((other) => other.hour === now.hour);
      const after = { ...now, balance: now.balance + (job?.amount ?? 0) };
      setNow(after);
      if (now.hour === dayEnd.hour) timer = setTimeout(tick, 2200, dayStart);
      else timer = setTimeout(tick, job ? 1700 : 190, { ...after, hour: now.hour + 1 });
    };
    setNow(dayStart);
    timer = setTimeout(tick, 2600, dayStart);
    return () => clearTimeout(timer);
  }, [running]);

  return (
    <div className="early-budget">
      <h3>Current balance: ${balance.toFixed(2)}</h3>
      <p>Wednesday, June 15, {hour % 12 || 12}:00 {hour < 12 ? 'AM' : 'PM'}</p>
      <ul>
        {jobs.map((job, index) => (
          <li key={job.name} style={{ '--order': index }} data-now={job.hour === hour || undefined}>
            <b>{job.name}</b>
            <span>{job.amount < 0 ? '−' : '+'}${Math.abs(job.amount)}</span>
            <code>{job.cron}</code>
          </li>
        ))}
      </ul>
      <small>Example amounts</small>
    </div>
  );
}

function FirstSite({ scene, ready }) {
  // Starts with no slice picked, then goes around from the second one
  const turn = useTurns(scene === 'wheel', wheelIcons.length + 1, 1100, 2200);
  const [name, icon, lifeSlice] = lifeParts[useTurns(scene === 'whole-life', lifeParts.length, 2300)];
  const picked = scene === 'whole-life' ? lifeSlice : turn ? turn % wheelIcons.length : null;

  return (
    <div className="early-site early-first">
      <svg className="early-wheel" viewBox="-160 -160 320 320">
        {wheelIcons.map((other, index) => <Slice key={other} index={index} style={{ '--order': index }} />)}
        {picked !== null && <Slice key={`picked-${picked}`} index={picked} data-picked="" />}
        <image href={ready ? `${IMAGES}/wheel-face.webp` : undefined} x="-50" y="-50" width="100" height="100" />
      </svg>
      <div className="early-life">
        <h3><Icon name={icon} />{name}</h3>
        <i /><i /><i />
      </div>
      <Budget running={scene === 'budget'} />
    </div>
  );
}

function DayOne({ ready }) {
  const photo = ready ? `${IMAGES}/day-one-photo.webp` : undefined;
  return (
    <div className="early-site early-day-one">
      <div>
        <div className="early-day-one-menu"><img src={photo} alt="" /><span>&gt; Home &lt;</span><span>Timeline</span><span>About</span></div>
        <section>
          <img src={photo} alt="" />
          <h3>Ephraim Becker</h3>
          <p><b>Age: </b>25</p>
          <p><b>Interests: </b>Technology, Astronomy, Trains</p>
        </section>
      </div>
    </div>
  );
}

export default function BeforeAresCity({ scene, stage, ready }) {
  return (
    <>
      <FirstPlan />
      <CityMap />
      <MegaPlan counting={stage === 'app'} ready={ready} />
      <SecondSite ready={ready} />
      <FirstSite scene={scene} ready={ready} />
      <DayOne ready={ready} />
    </>
  );
}
