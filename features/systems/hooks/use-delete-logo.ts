'use client';

import { useCallback } from 'react';
import { deleteLogoAction } from '../actions/delete-logo';
import type { UseDeleteLogoResult } from '../types';

export const useDeleteLogo = (): UseDeleteLogoResult => {
  const remove = useCallback(async (...args: Parameters<typeof deleteLogoAction>): Promise<string | null> => {
    const result = await deleteLogoAction(...args);
    // 404: that kind already has no logo, which is what was asked
    return result.ok || result.status === 404 ? null : result.message;
  }, []);
  return { remove };
};
