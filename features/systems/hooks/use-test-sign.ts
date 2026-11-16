'use client';

import { useCallback } from 'react';
import { base64ToBytes } from '@/lib/bytes';
import { testSignAction } from '../actions/test-sign';
import type { RunState, TestSignInput, UseTestSignResult } from '../types';

// One test run as the state the results list shows: done (even when signing failed) or failed (the request itself);
// the signed PDF is decoded once here so its thumbnail gets a stable buffer
export const useTestSign = (): UseTestSignResult => {
  const testSign = useCallback(async (id: string, input: TestSignInput): Promise<RunState> => {
    const result = await testSignAction(id, input);
    if (!result.ok) return { status: 'failed', error: result.message };
    let pdf: Uint8Array | null = null;
    try {
      pdf = result.data.pdf_base64 ? base64ToBytes(result.data.pdf_base64) : null;
    } catch {
      pdf = null;
    }
    return { status: 'done', result: result.data, pdf };
  }, []);
  return { testSign };
};
