'use client';

import { useSyncExternalStore } from 'react';
import { readCriteria, writeCriteria, writePortfolioFilters } from './portfolio-search';

const CHANGE = 'ares-search-change';

function subscribe(notify) {
  window.addEventListener(CHANGE, notify);
  window.addEventListener('popstate', notify);
  return () => {
    window.removeEventListener(CHANGE, notify);
    window.removeEventListener('popstate', notify);
  };
}
const getSearch = () => window.location.search;
const getServerSearch = () => '';

export function usePortfolioCriteria() {
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  return readCriteria(new URLSearchParams(search));
}

export function updatePortfolioCriteria(criteria, replace = false) {
  const url = new URL(window.location.href);
  writeCriteria(url.searchParams, criteria);
  commitCriteriaUrl(url, replace);
}

export function updatePortfolioFilters(filters, replace = false) {
  const url = new URL(window.location.href);
  writePortfolioFilters(url.searchParams, filters);
  commitCriteriaUrl(url, replace);
}

export function clearPortfolioFilters() {
  updatePortfolioFilters({});
}

function commitCriteriaUrl(url, replace = false) {
  if (url.href === window.location.href) return;
  if (replace) window.history.replaceState(null, '', url);
  else window.history.pushState(null, '', url);
  window.dispatchEvent(new Event(CHANGE));
}
