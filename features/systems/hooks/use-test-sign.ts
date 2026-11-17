'use client';

import { useCallback } from 'react';
import { base64ToBytes } from '@/lib/bytes';
import { testSignAction } from '../actions/test-sign';
import type { RunState, TestSignInput, UseTestSignResult } from '../types';

// One test run: done (even if signing failed) or failed (request error); the signed PDF is decoded once here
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
