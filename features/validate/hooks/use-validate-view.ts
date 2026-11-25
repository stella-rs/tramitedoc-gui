'use client';

import { useEffect, useRef, useState } from 'react';
import { useOptionalAgent } from '@/features/agent/hooks/use-optional-agent';
import { useAdminSession } from '@/features/auth/hooks/use-admin-session';
import { bytesToBase64 } from '@/lib/bytes';
import { pickPdf } from '@/lib/pick-pdf';
import type { PickedFile } from '@/lib/types';
import { resolveValidateSource } from '../lib/validate-source';
import type { ValidateSource, ValidateViewModel } from '../types';
import { useValidatePdf } from './use-validate-pdf';

// Picks a PDF and validates its signatures with the local agent or the server (again when the file, source or connection changes)
export const useValidateView = (): ValidateViewModel => {
  const agent = useOptionalAgent();
  const isConnected = agent?.agentInfo.status === 'connected';
  const session = useAdminSession();
  const server = useValidatePdf();
  const [picked, setPicked] = useState<ValidateSource | null>(null);
  const source = resolveValidateSource(picked, isConnected, session.available);
  const [file, setFile] = useState<PickedFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [staging, setStaging] = useState(false);
  // The agent's copy of the current file (the browser has no paths)
  const staged = useRef<{ file: PickedFile; path: string } | null>(null);

  useEffect(() => {
    if (!file) return;
    if (source === 'server') {
      if (session.available) void server.validate(file);
      return;
    }
    if (!isConnected || !agent) return;
    let cancelled = false;
    void (async (): Promise<void> => {
      let path = file.path ?? (staged.current?.file === file ? staged.current.path : null);
      if (!path) {
        setStaging(true);
        try {
          path = await agent.stageDocument(file.name, bytesToBase64(file.bytes));
          staged.current = { file, path };
        } catch (err) {
          setError(err instanceof Error ? err.message : 'No se pudo enviar el PDF al agente.');
          return;
        } finally {
          setStaging(false);
        }
      }
      if (!cancelled) agent.validateDocument({ local_path: path, filename: file.name });
    })();
    return (): void => {
      cancelled = true;
    };
    // Only when the file, the source, the connection or the session change: the actions are stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, source, isConnected, session.available]);

  const handlePickFile = async (given?: PickedFile): Promise<void> => {
    setError(null);
    try {
      const next = given ?? (await pickPdf());
      if (!next) return;
      agent?.resetValidateStatus();
      server.reset();
      setFile(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo abrir el archivo.');
    }
  };

  const fromServer = source === 'server';
  const status = staging ? 'validating' : fromServer ? server.status : (agent?.validateStatus ?? 'idle');
  const signatures = fromServer ? (server.report?.signatures ?? []) : (agent?.validateResponse?.signatures ?? []);

  return {
    source,
    setSource: setPicked,
    session,
    isConnected,
    file,
    filename: file?.name ?? '',
    error,
    reject: setError,
    staging,
    validateStatus: status,
    message: fromServer ? (server.error ?? server.report?.message ?? null) : (agent?.validateResponse?.message ?? null),
    signatures,
    overallValid: fromServer ? !!server.report?.valid : !!agent?.validateResponse?.valid,
    handlePickFile,
  };
};
