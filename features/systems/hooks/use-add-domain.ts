'use client';

import { useCallback } from 'react';
import type { ApiFailure } from '@/lib/api/types';
import { addDomainAction } from '../actions/add-domain';
import type { UseDomainMutationResult } from '../types';

export const useAddDomain = (): UseDomainMutationResult => {
  const run = useCallback(async (id: string, domain: string): Promise<ApiFailure | null> => {
    const result = await addDomainAction(id, domain);
    return result.ok ? null : { status: result.status, message: result.message, detail: result.detail };
  }, []);
  return { run };
};
