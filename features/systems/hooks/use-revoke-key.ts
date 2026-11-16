'use client';

import { useCallback } from 'react';
import { revokeKeyAction } from '../actions/revoke-key';
import type { UseRevokeKeyResult } from '../types';

// The confirm dialog keeps its own busy state and shows the returned message
export const useRevokeKey = (): UseRevokeKeyResult => {
  const revokeKey = useCallback(async (id: string): Promise<string | null> => {
    const result = await revokeKeyAction(id);
    return result.ok ? null : result.message;
  }, []);
  return { revokeKey };
};
