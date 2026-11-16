'use client';

import { useCallback } from 'react';
import { deleteProfileAction } from '../actions/delete-profile';
import type { UseDeleteProfileResult } from '../types';

export const useDeleteProfile = (): UseDeleteProfileResult => {
  const remove = useCallback(async (id: string): Promise<string | null> => {
    const result = await deleteProfileAction(id);
    return result.ok ? null : result.message;
  }, []);
  return { remove };
};
