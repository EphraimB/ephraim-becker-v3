import { useEffect, useRef, useState } from 'react';
import { EarthFace, MarsFace, readEarthTime, useMarsTime } from '../../components/SolClock';
import personal from '../../data/personal.json';
import { filterProjects } from '../../lib/portfolio-search';

export const SEARCH_EXAMPLE = 'oldest projects first';
const found = filterProjects({ query: SEARCH_EXAMPLE, shelf: null }).slice(0, 3);

const birth = Date.parse(personal.birthDate);
const MARS_YEAR = 686.98 * 86_400_000;

// The same two globes the clock opens into.
function TwoClocks({ running }) {
  const marsTime = useMarsTime();
  const [earthTime, setEarthTime] = useState(null);

  useEffect(() => {
    if (!running) return;
    const update = () => setEarthTime(readEarthTime(Date.now()));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [running]);

  return (
    <>
      <div className="museum-prop museum-globe museum-globe--mars"><MarsFace time={marsTime} expanded /></div>
      <div className="museum-prop museum-globe museum-globe--earth"><EarthFace time={earthTime} /></div>
    </>
  );
}

// A point on the orbit. An angle of 0 is the top, and a full turn is one Mars year.
const orbitPoint = (turn) => {
  const angle = (turn - 0.25) * 2 * Math.PI;
  return `${310 + 290 * Math.cos(angle)} ${165 + 140 * Math.sin(angle)}`;
};

// The age grows too quickly to go through React, so it's written straight to the page.
function MarsAge({ running }) {
  const years = useRef(null);
  const digits = useRef(null);
  const lap = useRef(null);
  const planet = useRef(null);

  useEffect(() => {
    if (!running) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame;
    const draw = () => {
      const age = (Date.now() - birth) / MARS_YEAR;
      const turn = age % 1;
      const [whole, decimals] = age.toFixed(9).split('.');
      years.current.textContent = `${whole}.${decimals.slice(0, 3)}`;
      digits.current.textContent = decimals.slice(3);
      lap.current.setAttribute('d', `M${orbitPoint(0)}A290 140 0 ${turn > 0.5 ? 1 : 0} 1 ${orbitPoint(turn)}`);
      planet.current.setAttribute('transform', `translate(${orbitPoint(turn)})`);
      if (!still) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [running]);

  return (
    <div className="museum-prop museum-age">
      <svg viewBox="0 0 620 330" fill="none">
        <ellipse cx="310" cy="165" rx="290" ry="140" stroke="#ff9f56" strokeOpacity=".35" strokeWidth="2" />
        <path ref={lap} stroke="#ff9f56" strokeWidth="5" strokeLinecap="round" />
        <circle ref={planet} r="17" fill="#c5603a" stroke="#ffd2b0" strokeWidth="2" />
      </svg>
      <p>MARS AGE: <b><span ref={years}>––</span><small ref={digits} /> MY</b></p>
    </div>
  );
}

function SearchResults() {
  return (
    <div className="museum-prop museum-list museum-found">
      {found.map(({ project, year }, index) => (
        <div key={project.id} style={{ '--order': index }}>
          <span>{project.title}<small>{project.hook}</small></span>
          <time>{year}</time>
        </div>
      ))}
    </div>
  );
}

export default function EasterEggs({ scene }) {
  return (
    <>
      <TwoClocks running={scene === 'two-clocks'} />
      <MarsAge running={scene === 'age'} />
      <SearchResults />
    </>
  );
}
