'use client';

import { useCallback, useState } from 'react';
import { useAgentWebSocket } from '@/features/agent/hooks/use-agent-websocket';
import { bytesToBase64 } from '@/lib/bytes';
import { pickPdf } from '@/lib/pick-pdf';
import type { PickedFile } from '@/lib/types';
import type { AgentPdf, UseAgentPdfResult } from '../types';

// Picks (or takes a dropped) PDF the agent can read: Tauri gives a disk path; the browser copies it to the agent's folder (open_base64_doc)
export const useAgentPdf = (): UseAgentPdfResult => {
  const { stageDocument } = useAgentWebSocket();
  const [file, setFile] = useState<AgentPdf | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = useCallback(async (given?: PickedFile): Promise<AgentPdf | null> => {
    setError(null);
    try {
      const picked = given ?? (await pickPdf());
      if (!picked) return null;
      let path = picked.path;
      if (!path) {
        setPreparing(true);
        path = await stageDocument(picked.name, bytesToBase64(picked.bytes));
      }
      const next = { name: picked.name, bytes: picked.bytes, path };
      setFile(next);
      return next;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo abrir el archivo.');
      return null;
    } finally {
      setPreparing(false);
    }
  }, [stageDocument]);

  const reject = useCallback((message: string): void => setError(message), []);

  const clear = useCallback((): void => {
    setFile(null);
    setError(null);
  }, []);

  return { file, preparing, error, pick, reject, clear };
};
