'use client';

import { useCallback } from 'react';
import { deleteTemplateAction } from '../actions/delete-template';
import type { UseTemplateFileMutationResult } from '../types';

// Deletes a type's .docx; 404 (already gone) counts as done
export const useDeleteTemplate = (): UseTemplateFileMutationResult => {
  const run = useCallback(async (ref: string, code: string): Promise<string | null> => {
    const result = await deleteTemplateAction(ref, code);
    return result.ok || result.status === 404 ? null : result.message;
  }, []);
  return { run };
};
