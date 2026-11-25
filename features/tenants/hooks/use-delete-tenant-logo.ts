'use client';

import { useCallback } from 'react';
import type { UseDeleteLogoResult } from '@/features/systems/types';
import { deleteTenantLogoAction } from '../actions/delete-tenant-logo';

export const useDeleteTenantLogo = (): UseDeleteLogoResult => {
  const remove = useCallback(async (...args: Parameters<typeof deleteTenantLogoAction>): Promise<string | null> => {
    const result = await deleteTenantLogoAction(...args);
    // 404: that kind already has no logo, which is what was asked
    return result.ok || result.status === 404 ? null : result.message;
  }, []);
  return { remove };
};
