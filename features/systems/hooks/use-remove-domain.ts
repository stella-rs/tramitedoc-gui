'use client';

import { useCallback } from 'react';
import type { ApiFailure } from '@/lib/api/types';
import { removeDomainAction } from '../actions/remove-domain';
import type { UseDomainMutationResult } from '../types';

export const useRemoveDomain = (): UseDomainMutationResult => {
  const run = useCallback(async (id: string, domain: string): Promise<ApiFailure | null> => {
    const result = await removeDomainAction(id, domain);
    return result.ok ? null : { status: result.status, message: result.message, detail: result.detail };
  }, []);
  return { run };
};
