'use client';

import { useCallback } from 'react';
import { deleteTenantLogoAction } from '../actions/delete-tenant-logo';
import type { UseDeleteTenantLogoResult } from '../types';

export const useDeleteTenantLogo = (): UseDeleteTenantLogoResult => {
  const remove = useCallback(async (...args: Parameters<typeof deleteTenantLogoAction>): Promise<string | null> => {
    const result = await deleteTenantLogoAction(...args);
    // 404: there is no logo already, which is what was asked
    return result.ok || result.status === 404 ? null : result.message;
  }, []);
  return { remove };
};
