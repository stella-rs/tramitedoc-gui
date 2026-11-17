'use client';

import { useCallback } from 'react';
import { deleteTenantAction } from '../actions/delete-tenant';
import type { UseDeleteTenantResult } from '../types';

// Deletes an entity; the confirm dialog shows the API's 409 (systems or certificates still attached)
export const useDeleteTenant = (): UseDeleteTenantResult => {
  const remove = useCallback(async (id: string): Promise<string | null> => {
    const result = await deleteTenantAction(id);
    return result.ok ? null : result.message;
  }, []);
  return { remove };
};
