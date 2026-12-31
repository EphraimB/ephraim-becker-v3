import { useSyncExternalStore } from 'react';

// What the museum asks the Dynamic Island to show. A trip or an open search comes first.
let preview = null;
const listeners = new Set();

const subscribe = (notify) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};
const read = () => preview;
const readOnServer = () => null;

// Changes what the island shows for a moment, without changing where the visitor is.
// `{ sector }` shows another sector, `{ title }` shows a place that's no longer in the city, `{ search }` shows words in
// the search field, and null shows the real place.
export function previewIsland(next) {
  preview = next;
  listeners.forEach((notify) => notify());
}

export const useIslandPreview = () => useSyncExternalStore(subscribe, read, readOnServer);
