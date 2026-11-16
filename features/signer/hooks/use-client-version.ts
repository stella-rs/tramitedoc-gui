'use client';

import { useEffect, useState } from 'react';
import { version as packageVersion } from '@/package.json';
import { IS_TAURI } from '@/lib/env';

// Version the agent puts in the PAdES "Ubicación" field: the desktop app's own version, or the console's package version
export const useClientVersion = (): string => {
  const [tauriVersion, setTauriVersion] = useState('');

  useEffect(() => {
    if (!IS_TAURI) return;
    let active = true;
    void import('@tauri-apps/api/app')
      .then(({ getVersion }) => getVersion())
      .then((v): void => {
        if (active) setTauriVersion(v);
      })
      .catch((): void => {});
    return (): void => {
      active = false;
    };
  }, []);

  return IS_TAURI ? tauriVersion : packageVersion;
};
