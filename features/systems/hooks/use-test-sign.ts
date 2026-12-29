'use client';

import { useCallback } from 'react';
import { useCertificateKey } from '@/features/certificates/hooks/use-certificate-key';
import type { HeldKey } from '@/features/certificates/types';
import { base64ToBytes } from '@/lib/bytes';
import { testSignAction } from '../actions/test-sign';
import type { RunState, TestSignInput, UseTestSignResult } from '../types';

// One test run: done (even if signing failed) or failed (request error); the signed PDF is decoded once here; asks for the certificate's key
export const useTestSign = (): UseTestSignResult => {
  const { run, dialog } = useCertificateKey();
  const testSign = useCallback(async (id: string, input: TestSignInput, held?: HeldKey): Promise<RunState | null> => {
    const result = await run((key) => testSignAction(id, { ...input, certificate_key: key }), held);
    if (!result) return null;
    if (!result.ok) return { status: 'failed', error: result.message };
    let pdf: Uint8Array | null = null;
    try {
      pdf = result.data.pdf_base64 ? base64ToBytes(result.data.pdf_base64) : null;
    } catch {
      pdf = null;
    }
    return { status: 'done', result: result.data, pdf };
  }, [run]);
  return { testSign, keyDialog: dialog };
};
