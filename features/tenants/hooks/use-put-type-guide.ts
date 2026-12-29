'use client';

import { useCallback } from 'react';
import { putTypeGuideAction } from '../actions/put-type-guide';
import type { StampStyle } from '@/features/profiles/types';
import type { UsePutTypeGuideResult } from '../types';

// Saves the stamp of the tests of a document type
export const usePutTypeGuide = (): UsePutTypeGuideResult => {
  const save = useCallback(async (ref: string, code: string, guide: StampStyle): Promise<string | null> => {
    const result = await putTypeGuideAction(ref, code, guide);
    return result.ok ? null : `No se pudo guardar el sello: ${result.message}`;
  }, []);
  return { save };
};
