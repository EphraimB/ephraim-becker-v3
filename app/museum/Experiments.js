import { useEffect, useRef, useState } from 'react';
import { useTurns, wantsLessMotion } from './motion';

// Ideas that were tried on the site and dropped, with the words and artwork they had in its git history.
// The neurodiversity park has nothing here: its stop only changes the background and the island's name.

const IMAGES = '/assets/images/museum';

// Part of the old conversation. In each step, the first answer gets picked and leads to the next one.
const conversation = [
  {
    title: '👋 GENERAL INTRODUCTION',
    text: 'Welcome to my Citizen Suite! I’m Ephraim Becker.',
    answers: ['Explore Hobbies & Passions 🚴', 'Go to Studies & Logic 🎓', 'Hey, completely unrelated, but let’s warp to my portfolio! 📂'],
  },
  {
    title: '🚴 HOBBIES & PASSIONS',
    text: 'I have a wide range of hobbies that keep me balanced! Let’s go through them—where should we start?',
    answers: ['Smooth Biking & Headwinds 🚲', 'Tech & GUI Coding 💻', 'Classical Organ & Pop Music 🎵', 'Flag Football & Team Plays 🏈'],
  },
  {
    title: '🚲 SMOOTH CYCLING & FREEDOM',
    text: 'Biking is one of my favorite outdoor activities! What I love most is the sheer freedom it gives me.',
    answers: ['What happens when there’s a strong headwind? 💨', 'Do you play flag football too? 🏈'],
  },
  {
    title: '💨 CYCLING HEADWIND CHALLENGE',
    text: 'Biking is peaceful and relaxing—except when there is a strong headwind!',
    answers: ['Can we return to the main hobbies menu? 🚴', 'That sounds intense! Tell me about flag football. 🏈'],
  },
];

function Conversation({ running }) {
  const now = useTurns(running, conversation.length, 2900);

  return (
    <div className="museum-prop tried-ask">
      {conversation.map(({ title, text, answers }, index) => (
        <div key={title} data-now={index === now || undefined} data-past={index < now || undefined}>
          <b>{title}</b>
          {text}
          <ul>{answers.map((answer) => <li key={answer}>[ {answer} ]</li>)}</ul>
        </div>
      ))}
    </div>
  );
}

// The pill, the computer it builds, and then a phone, a watch and a laptop that nobody needs anymore.
const labScenes = [
  ['pill', 'pill.webp', 'Swallow. Sync. Enjoy.'],
  ['brain', 'pill-brain.webp', 'Connecting to Your Thoughts.'],
  ['free', 'pill-mars.webp', 'HUD-Free. Screen-Free.'],
];

function ResearchLab({ stage, ready }) {
  return (
    <div className="museum-prop tried-lab">
      {labScenes.map(([name, image, headline]) => (
        <figure key={name} data-now={name === stage || undefined}>
          <img src={ready ? `${IMAGES}/${image}` : undefined} alt="" />
          <figcaption>{headline}</figcaption>
        </figure>
      ))}
      <ul>
        <li><svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></svg></li>
        <li><svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="3" /><path d="M9 7l.6-4h4.8L15 7M9 17l.6 4h4.8l.6-4M12 10v2.2l1.5.8" /></svg></li>
        <li><svg viewBox="0 0 24 24"><rect x="4.5" y="5" width="15" height="10.5" rx="1.5" /><path d="M2 19h20" /></svg></li>
      </ul>
    </div>
  );
}

// The order the parts are noticed in, as if a mouse wandered over them or a phone scrolled past them.
const MOUSE_PATH = [0, 1, 3, 5, 2, 4];
const SCROLL_PATH = [0, 1, 2, 5, 3, 1];

// A homepage that brings forward what you seem to be looking at. It wanders by itself until a mouse moves over it.
function NoticingHomepage({ running, ready }) {
  const panel = useRef(null);
  const page = useRef(null);
  const [noticed, setNoticed] = useState(null);
  const [byHand, setByHand] = useState(false);

  useEffect(() => {
    if (!running) return;
    const parts = [...page.current.querySelectorAll('[data-part]')];
    const path = window.matchMedia('(max-width: 900px)').matches ? SCROLL_PATH : MOUSE_PATH;
    let timer;

    const notice = (index) => {
      const { offsetLeft: x, offsetTop: y, offsetWidth: width, offsetHeight: height } = parts[index];
      const middle = y + height / 2 - panel.current.clientHeight / 2;
      const furthest = page.current.offsetHeight - panel.current.clientHeight;
      panel.current.style.setProperty('--look-x', `${x + width * 0.84}px`);
      panel.current.style.setProperty('--look-y', `${y + height * 0.8}px`);
      panel.current.style.setProperty('--scrolled', `${Math.max(0, Math.min(furthest, middle))}px`);
      setNoticed(index);
    };
    const wander = (step) => {
      notice(path[step]);
      if (!wantsLessMotion()) timer = setTimeout(wander, 1900, (step + 1) % path.length);
    };
    const onMove = ({ pointerType, clientX, clientY }) => {
      if (pointerType !== 'mouse') return;
      const over = parts.findIndex((part) => {
        const { left, right, top, bottom } = part.getBoundingClientRect();
        return clientX > left && clientX < right && clientY > top && clientY < bottom;
      });
      if (over < 0) return;
      clearTimeout(timer);
      setByHand(true);
      notice(over);
    };

    setNoticed(null);
    setByHand(false);
    timer = setTimeout(wander, 900, 0);
    window.addEventListener('pointermove', onMove);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', onMove);
    };
  }, [running]);

  const part = (index) => ({ 'data-part': '', 'data-noticed': index === noticed || undefined });

  return (
    <div ref={panel} className="museum-prop tried-noticing" data-noticing={noticed !== null || undefined}
      data-by-hand={byHand || undefined}>
      <div ref={page}>
        <div className="tried-citizen" {...part(0)}>
          <img src={ready ? `${IMAGES}/old-photo.webp` : undefined} alt="" />
          <span><em>CITIZEN:</em><br />Ephraim Becker</span>
        </div>
        <div className="tried-biography" {...part(1)}>
          <h3>CITIZEN BIOGRAPHY LOG</h3>
          I’m a computer science student at Adelphi University. I got into coding because graphical interfaces fascinated me.
        </div>
        <div className="tried-interests">
          {['Technology', 'Sci-fi', 'Music', 'Biking'].map((interest, index) => (
            <div key={interest} {...part(index + 2)}>{interest}</div>
          ))}
        </div>
      </div>
      <i />
    </div>
  );
}

export default function Experiments({ scene, stage, ready }) {
  return (
    <>
      <Conversation running={scene === 'ask'} />
      <ResearchLab stage={stage} ready={ready} />
      <NoticingHomepage running={scene === 'noticing'} ready={ready} />
    </>
  );
}
