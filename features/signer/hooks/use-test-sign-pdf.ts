'use client';

import { useCallback, useMemo, useState } from 'react';
import { useCertificateKey } from '@/features/certificates/hooks/use-certificate-key';
import { base64ToBytes } from '@/lib/bytes';
import { testSignPdfAction } from '../actions/test-sign-pdf';
import type { TestSignPdfInput, TestSignPdfResult, UseTestSignPdfResult } from '../types';

// One server test signature: the result (200 even when signing failed, ok: false) and the signed PDF decoded once
export const useTestSignPdf = (): UseTestSignPdfResult => {
  const { run, dialog } = useCertificateKey();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TestSignPdfResult | null>(null);

  const sign = useCallback(async (input: TestSignPdfInput): Promise<void> => {
    setBusy(true);
    setError(null);
    setResult(null);
    const res = await run((key) => testSignPdfAction({ ...input, certificate_key: key }));
    setBusy(false);
    if (!res) return;
    if (!res.ok) return setError(res.status === 404 ? 'La API aún no tiene la firma de prueba (POST /api/admin/test-sign-pdf): actualízala.' : res.message);
    if (!res.data.ok) setError(res.data.error || 'La firma de prueba falló.');
    setResult(res.data);
  }, [run]);

  const pdf = result?.pdf_base64 ?? null;
  const signedBytes = useMemo(() => {
    try {
      return pdf ? base64ToBytes(pdf) : null;
    } catch {
      return null;
    }
  }, [pdf]);

  const reset = useCallback((): void => {
    setResult(null);
    setError(null);
  }, []);

  return { busy, error, result, signedBytes, sign, keyDialog: dialog, reset };
};
