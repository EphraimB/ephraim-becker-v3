import { useLayoutEffect, useRef } from 'react';

function measure(deck, view) {
  const scrollArea = deck.parentElement;
  const innerScroll = getComputedStyle(scrollArea).overflowY === 'auto';
  const scroller = innerScroll ? scrollArea : document.scrollingElement;
  const box = deck.getBoundingClientRect();
  const visible = innerScroll ? scrollArea.getBoundingClientRect() : { top: 0, bottom: innerHeight };
  const cards = new Map(Array.from(deck.querySelectorAll('[data-archive-project]'), (node) => [
    node.dataset.archiveProject,
    { node, x: node.offsetLeft, y: node.offsetTop, width: node.offsetWidth, height: node.offsetHeight },
  ]));
  return { view, cards, box, scroller, visible, top: scroller.scrollTop };
}

export default function useArchiveViewMotion(grid, view) {
  const previous = useRef(null);
  const running = useRef([]);

  useLayoutEffect(() => {
    const deck = grid.current;
    const scrollArea = deck.parentElement;
    const refresh = () => {
      const snapshot = previous.current;
      if (!snapshot) return;
      snapshot.top = snapshot.scroller.scrollTop;
      snapshot.box = deck.getBoundingClientRect();
      if (snapshot.scroller === scrollArea) snapshot.visible = scrollArea.getBoundingClientRect();
    };
    const resize = () => {
      if (previous.current) previous.current = measure(deck, previous.current.view);
    };
    window.addEventListener('scroll', refresh, { passive: true });
    scrollArea.addEventListener('scroll', refresh, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('scroll', refresh);
      scrollArea.removeEventListener('scroll', refresh);
      window.removeEventListener('resize', resize);
      running.current.forEach((animation) => animation.cancel());
    };
  }, [grid]);

  useLayoutEffect(() => {
    const deck = grid.current;
    const before = previous.current;
    let after = measure(deck, view);
    previous.current = after;
    if (!before || before.view === view) return;

    running.current.forEach((animation) => animation.cancel());
    running.current = [];

    if (before.scroller === after.scroller && before.top > 0) {
      const anchor = [...before.cards].find(([, card]) =>
        before.box.top + card.y + card.height > before.visible.top &&
        before.box.top + card.y < before.visible.bottom);
      const next = anchor && after.cards.get(anchor[0]);
      if (next) {
        const oldTop = before.box.top + anchor[1].y;
        const hidden = Math.max(0, before.visible.top - oldTop);
        const nextHidden = Math.min(hidden * next.height / anchor[1].height, Math.max(0, next.height - 32));
        const targetTop = hidden > 0 ? after.visible.top - nextHidden : oldTop;
        after.scroller.scrollTop += after.box.top + next.y - targetTop;
        after = measure(deck, view);
        previous.current = after;
      }
    }

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timing = { duration: 220, easing: 'cubic-bezier(.22,.75,.28,1)' };
    for (const [id, next] of after.cards) {
      const start = before.cards.get(id);
      const endY = after.box.top + next.y;
      if (!start || endY + next.height < after.visible.top || endY > after.visible.bottom) continue;
      const dx = before.box.left + start.x - after.box.left - next.x;
      const dy = before.box.top + start.y - endY;
      running.current.push(next.node.animate([
        { translate: `${dx}px ${dy}px`, opacity: .75 }, { translate: '0 0', opacity: 1 },
      ], timing));
      running.current.push(next.node.querySelector('.archive-entry-surface').animate([
        { scale: `${start.width / next.width} ${start.height / next.height}` }, { scale: '1 1' },
      ], timing));
      const image = next.node.querySelector('.archive-project-cover img');
      if (image) running.current.push(image.animate([
        { opacity: .72, transform: 'scale(1.07)' }, { opacity: 1, transform: 'scale(1)' },
      ], timing));
    }
  });
}
