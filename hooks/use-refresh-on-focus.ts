'use client';

import { useEffect, useRef } from 'react';

const MIN_GAP_MS = 5_000;

// Reads again when the user comes back to the browser tab: what the SGD changed meanwhile shows up by itself
export const useRefreshOnFocus = (refresh: () => void, enabled: boolean): void => {
  const refreshRef = useRef(refresh);
  const last = useRef(0);

  useEffect(() => {
    refreshRef.current = refresh;
  });

  useEffect(() => {
    if (!enabled) return;
    const run = (): void => {
      if (document.visibilityState !== 'visible' || Date.now() - last.current < MIN_GAP_MS) return;
      last.current = Date.now();
      refreshRef.current();
    };
    window.addEventListener('focus', run);
    document.addEventListener('visibilitychange', run);
    return (): void => {
      window.removeEventListener('focus', run);
      document.removeEventListener('visibilitychange', run);
    };
  }, [enabled]);
};
