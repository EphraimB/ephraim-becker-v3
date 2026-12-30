import { useSyncExternalStore } from 'react';

// Lets a page change what the Dynamic Island shows for a moment, without changing where the visitor is.
// `{ title }` shows another place's name, `{ search }` shows words in the search field, and null shows the real place.
let preview = null;
const listeners = new Set();

export function previewIsland(next) {
  preview = next;
  listeners.forEach((notify) => notify());
}

function subscribe(notify) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

const read = () => preview;
const readOnServer = () => null;

export const useIslandPreview = () => useSyncExternalStore(subscribe, read, readOnServer);
