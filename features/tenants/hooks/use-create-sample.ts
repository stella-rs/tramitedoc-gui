'use client';

import { useCallback, useState } from 'react';
import { createTenantSampleAction } from '../actions/create-tenant-sample';
import { sampleSaveError } from '../lib/sample-form';
import type { CreateSampleInput, UseCreateSampleResult } from '../types';

export const useCreateSample = (): UseCreateSampleResult => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const create = useCallback(async (ref: string, input: CreateSampleInput): Promise<boolean> => {
    setBusy(true);
    setError(null);
    const result = await createTenantSampleAction(ref, input);
    setBusy(false);
    if (!result.ok) setError(sampleSaveError(result.status, result.message));
    return result.ok;
  }, []);
  const clearError = useCallback((): void => setError(null), []);
  return { busy, error, create, clearError };
};
