'use client';

import { useCallback } from 'react';
import { deleteDocTypeStampAction } from '../actions/delete-doc-type-stamp';
import type { StampStyle } from '@/features/profiles/types';
import type { UseDeleteDocTypeStampResult } from '../types';

// Removes a type's stamp position; 404 (already gone) counts as done
export const useDeleteDocTypeStamp = (): UseDeleteDocTypeStampResult => {
  const run = useCallback(async (ref: string, code: string, style: StampStyle): Promise<string | null> => {
    const result = await deleteDocTypeStampAction(ref, code, style);
    return result.ok || result.status === 404 ? null : result.message;
  }, []);
  return { run };
};
