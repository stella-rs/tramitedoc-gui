'use client';

import { useCallback, useSyncExternalStore } from 'react';
import type { HashTabState } from './types';

const subscribe = (onChange: () => void): (() => void) => {
  window.addEventListener('hashchange', onChange);
  return (): void => window.removeEventListener('hashchange', onChange);
};
const getHash = (): string => window.location.hash;
// Prerendered without a hash: the default tab
const getServerHash = (): string => '';

// Active tab of a detail page, kept in the URL hash (#logos) so it survives reloads and can be linked
export const useHashTab = <T extends string>(parse: (hash: string) => T): HashTabState<T> => {
  const tab = parse(useSyncExternalStore(subscribe, getHash, getServerHash));
  const setTab = useCallback((next: T): void => {
    // replaceState keeps Next's history entry and adds none per tab; it fires no hashchange, so notify by hand
    window.history.replaceState(window.history.state, '', `#${next}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }, []);
  return { tab, setTab };
};
