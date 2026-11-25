'use client';

import { useCallback, useState } from 'react';
import { updateTenantSampleAction } from '../actions/update-tenant-sample';
import { sampleSaveError } from '../lib/sample-form';
import type { UpdateSampleInput, UseUpdateSampleResult } from '../types';

export const useUpdateSample = (): UseUpdateSampleResult => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const update = useCallback(async (ref: string, sampleId: string, input: UpdateSampleInput): Promise<boolean> => {
    // Nothing changed: nothing to send
    if (Object.keys(input).length === 0) return true;
    setBusy(true);
    setError(null);
    const result = await updateTenantSampleAction(ref, sampleId, input);
    setBusy(false);
    if (!result.ok) setError(sampleSaveError(result.status, result.message));
    return result.ok;
  }, []);
  const clearError = useCallback((): void => setError(null), []);
  return { busy, error, update, clearError };
};
