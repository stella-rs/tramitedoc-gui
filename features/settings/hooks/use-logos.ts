'use client';

import { useCallback, useEffect, useState } from 'react';
import { pickFile } from '@/lib/pick-pdf';
import type { PickedFile } from '@/lib/types';
import { getLogoStatusAction } from '../actions/get-logo-status';
import { resetLogoAction } from '../actions/reset-logo';
import { saveLogoAction } from '../actions/save-logo';
import type { LogoKind, LogoState, UseLogosResult } from '../types';

const LOADING: LogoState = { exists: false, data_url: null, path: '', loading: true, error: null };
const KINDS: LogoKind[] = ['firma', 'visto_bueno'];

// The agent's two stamp logos (desktop only): load on mount, replace with a PNG, restore the default
export const useLogos = (): UseLogosResult => {
  const [logos, setLogos] = useState<Record<LogoKind, LogoState>>({ firma: LOADING, visto_bueno: LOADING });

  const patch = useCallback((kind: LogoKind, change: Partial<LogoState>): void => setLogos((prev) => ({ ...prev, [kind]: { ...prev[kind], ...change } })), []);

  const refresh = useCallback(
    async (kind: LogoKind): Promise<void> => {
      const result = await getLogoStatusAction(kind);
      patch(kind, result.ok ? { ...result.data, loading: false, error: null } : { loading: false, error: result.message });
    },
    [patch],
  );

  useEffect(() => {
    // Reads both logos once, setting state only when each Tauri command answers
    let active = true;
    for (const kind of KINDS) {
      void getLogoStatusAction(kind).then((result): void => {
        if (active) patch(kind, result.ok ? { ...result.data, loading: false, error: null } : { loading: false, error: result.message });
      });
    }
    return (): void => {
      active = false;
    };
  }, [patch]);

  // Runs a write command, then shows the new logo (or the error)
  const write = async (kind: LogoKind, run: () => ReturnType<typeof resetLogoAction>): Promise<void> => {
    patch(kind, { loading: true, error: null });
    const result = await run();
    if (result.ok) await refresh(kind);
    else patch(kind, { loading: false, error: result.message });
  };

  const change = async (kind: LogoKind, given?: PickedFile): Promise<void> => {
    const picked = given ?? (await pickFile(['png'], 'Imagen (PNG)'));
    if (picked) await write(kind, () => saveLogoAction(kind, picked.bytes));
  };

  const reset = (kind: LogoKind): Promise<void> => write(kind, () => resetLogoAction(kind));

  const reject = (kind: LogoKind, message: string): void => patch(kind, { error: message });

  return { firma: logos.firma, vistoBueno: logos.visto_bueno, change, reset, reject };
};
