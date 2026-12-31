import { useEffect, useEffectEvent, useSyncExternalStore } from 'react';

// What pages ask the Dynamic Island to show. The island reads both of these, and a trip or an open search comes first.
function createStore() {
  let value = null;
  const listeners = new Set();
  const subscribe = (notify) => {
    listeners.add(notify);
    return () => listeners.delete(notify);
  };
  const read = () => value;
  const readOnServer = () => null;

  return {
    set(next) {
      value = next;
      listeners.forEach((notify) => notify());
    },
    use: () => useSyncExternalStore(subscribe, read, readOnServer),
  };
}

const preview = createStore();
const activity = createStore();

// Lets a page change what the island shows for a moment, without changing where the visitor is.
// `{ title, detail }` shows another place, `{ search }` shows words in the search field, and null shows the real place.
export const previewIsland = preview.set;
export const useIslandPreview = preview.use;

// Shows what the visitor is doing on this page, such as reading about an interest or pulling out a slate.
// `action` is the island's button for it: `{ label, run }`. Pass null when there's nothing to show.
export function useLiveActivity(now) {
  const run = useEffectEvent(() => now?.action?.run());
  const title = now?.title;
  const detail = now?.detail;
  const icon = now?.icon;
  const label = now?.action?.label;

  useEffect(() => {
    if (!title) return;
    activity.set({ title, detail, icon, action: label && { label, run: () => run() } });
    return () => activity.set(null);
  }, [title, detail, icon, label]);
}
export const useIslandActivity = activity.use;
