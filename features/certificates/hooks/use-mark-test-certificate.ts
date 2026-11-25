'use client';

import { useCallback } from 'react';
import { updateCertificateAction } from '../actions/update-certificate';
import type { UseMarkTestCertificateResult } from '../types';

// Marks a certificate as test-only (or back to real documents); resolves with an error message or null
export const useMarkTestCertificate = (): UseMarkTestCertificateResult => {
  const mark = useCallback(async (id: string, isTest: boolean): Promise<string | null> => {
    const result = await updateCertificateAction(id, { is_test: isTest });
    return result.ok ? null : result.message;
  }, []);
  return { mark };
};
