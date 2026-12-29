'use client';

import { useCallback, useSyncExternalStore } from 'react';
import type { ViewMode, ViewModeState } from './types';

const subscribe = (onChange: () => void): (() => void) => {
  window.addEventListener('storage', onChange);
  return (): void => window.removeEventListener('storage', onChange);
};
const getServerMode = (): ViewMode => 'list';

// List or cards, remembered in this browser under `storageKey`
export const useViewMode = (storageKey: string): ViewModeState => {
  const getMode = (): ViewMode => {
    try {
      return localStorage.getItem(storageKey) === 'cards' ? 'cards' : 'list';
    } catch {
      // Storage can be blocked (private mode, some webviews)
      return 'list';
    }
  };
  const mode = useSyncExternalStore(subscribe, getMode, getServerMode);
  const setMode = useCallback(
    (next: ViewMode): void => {
      try {
        localStorage.setItem(storageKey, next);
      } catch {
        return;
      }
      // The native event only fires in other tabs
      window.dispatchEvent(new StorageEvent('storage', { key: storageKey }));
    },
    [storageKey],
  );
  return { mode, setMode };
};
