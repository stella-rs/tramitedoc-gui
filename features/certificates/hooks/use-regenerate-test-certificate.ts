'use client';

import { useCallback, useState } from 'react';
import { generateTestCertificateAction } from '../actions/generate-test-certificate';
import { generateFailure } from '../lib/test-candidates';
import type { ServerCertificate, UseRegenerateTestCertificateResult } from '../types';

// Replaces a generated test certificate with a new one for the same user, with a new key
export const useRegenerateTestCertificate = (tenantId: string, onDone: () => void): UseRegenerateTestCertificateResult => {
  const [target, setTarget] = useState<ServerCertificate | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ask = useCallback((certificate: ServerCertificate): void => {
    setError(null);
    setTarget(certificate);
  }, []);

  const confirm = async (key: string): Promise<void> => {
    if (!target) return;
    setTarget(null);
    setBusyId(target.id);
    const result = await generateTestCertificateAction(tenantId, target.dni, key, true);
    setBusyId(null);
    if (result.ok) onDone();
    else setError(`No se pudo regenerar el certificado de «${target.name}»: ${generateFailure(result.status, result.message)}`);
  };

  return { target, ask, cancel: useCallback((): void => setTarget(null), []), busyId, error, confirm };
};
