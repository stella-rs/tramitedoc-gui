'use client';

import { useCallback, useState } from 'react';
import { useOptionalAgent } from '@/features/agent/hooks/use-optional-agent';
import { validateLogoFile } from '@/features/systems/lib/logos';
import { bytesToBase64 } from '@/lib/bytes';
import { pickFile } from '@/lib/pick-pdf';
import type { PickedFile } from '@/lib/types';
import type { SignLogo, UseSignLogoResult } from '../types';

// A PNG for this signature only (never stored); with `stage`, the browser copies it to the agent (open_base64_doc) for logo_path
export const useSignLogo = (stage: boolean): UseSignLogoResult => {
  const agent = useOptionalAgent();
  const stageDocument = agent?.stageDocument;
  const [logo, setLogo] = useState<SignLogo | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = useCallback(
    async (given?: PickedFile): Promise<void> => {
      setError(null);
      try {
        const picked = given ?? (await pickFile(['png'], 'Imagen PNG'));
        if (!picked) return;
        const problem = validateLogoFile(picked.name, picked.bytes);
        if (problem) return setError(problem);
        const base64 = bytesToBase64(picked.bytes);
        // Tauri gives a disk path; the browser needs the agent to hold a copy
        let path = picked.path;
        if (stage && !path && stageDocument) {
          setBusy(true);
          path = await stageDocument(`logo-firma-${Date.now()}.png`, base64);
        }
        setLogo({ name: picked.name, bytes: picked.bytes, base64, path: stage ? path : null });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo leer el logo.');
      } finally {
        setBusy(false);
      }
    },
    [stage, stageDocument],
  );

  const reject = useCallback((message: string): void => setError(message), []);
  const clear = useCallback((): void => {
    setLogo(null);
    setError(null);
  }, []);

  return { logo, busy, error, pick, reject, clear };
};
