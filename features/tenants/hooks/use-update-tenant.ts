'use client';

import { useCallback, useState } from 'react';
import { updateTenantAction } from '../actions/update-tenant';
import type { UpdateTenantInput, UseUpdateTenantResult } from '../types';

export const useUpdateTenant = (): UseUpdateTenantResult => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateTenantResult = useCallback(async (id: string, input: UpdateTenantInput): Promise<string | null> => {
    setBusy(true);
    setError(null);
    const result = await updateTenantAction(id, input);
    setBusy(false);
    if (!result.ok) setError(result.message);
    return result.ok ? null : result.message;
  }, []);
  const updateTenant = useCallback(async (id: string, input: UpdateTenantInput): Promise<boolean> => (await updateTenantResult(id, input)) === null, [updateTenantResult]);

  const clearError = useCallback((): void => setError(null), []);
  return { busy, error, updateTenant, updateTenantResult, clearError };
};
