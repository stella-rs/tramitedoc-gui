'use client';

import { useCallback } from 'react';
import { deleteTemplatePdfAction } from '../actions/delete-template-pdf';
import type { UseTemplateFileMutationResult } from '../types';

// Deletes a type's uploaded PDF; 404 (already gone) counts as done
export const useDeleteTypePdf = (): UseTemplateFileMutationResult => {
  const run = useCallback(async (ref: string, code: string): Promise<string | null> => {
    const result = await deleteTemplatePdfAction(ref, code);
    return result.ok || result.status === 404 ? null : result.message;
  }, []);
  return { run };
};
