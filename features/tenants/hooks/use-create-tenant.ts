'use client';

import { useCallback, useState } from 'react';
import { createTenantAction } from '../actions/create-tenant';
import type { CreateTenantInput, Tenant, UseCreateTenantResult } from '../types';

export const useCreateTenant = (): UseCreateTenantResult => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createTenant = useCallback(async (input: CreateTenantInput): Promise<Tenant | null> => {
    setBusy(true);
    setError(null);
    const result = await createTenantAction(input);
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return null;
    }
    return result.data;
  }, []);

  const clearError = useCallback((): void => setError(null), []);
  return { busy, error, createTenant, clearError };
};
