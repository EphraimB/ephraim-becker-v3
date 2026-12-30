import { useEffect, useState } from 'react';

export const wantsLessMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Counts from 0 up to `count` and starts over, for as long as `running` is true. It stays on 0 with reduced motion.
export function useTurns(running, count, every, delay = every) {
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    if (!running) return;
    setTurn(0);
    if (wantsLessMotion()) return;
    let timer = setTimeout(function next() {
      setTurn((now) => (now + 1) % count);
      timer = setTimeout(next, every);
    }, delay);
    return () => clearTimeout(timer);
  }, [running, count, every, delay]);

  return turn;
}
