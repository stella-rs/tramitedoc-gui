'use client';

import { useCallback } from 'react';
import { deleteTenantSampleAction } from '../actions/delete-tenant-sample';
import type { UseDeleteSampleResult } from '../types';

// Deletes an entity sample; the confirm dialog shows the error, if any
export const useDeleteSample = (): UseDeleteSampleResult => {
  const remove = useCallback(async (ref: string, sampleId: string): Promise<string | null> => {
    const result = await deleteTenantSampleAction(ref, sampleId);
    // 404: already gone
    return result.ok || result.status === 404 ? null : result.message;
  }, []);
  return { remove };
};
