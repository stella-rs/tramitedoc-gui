'use client';

import { useCallback } from 'react';
import { bytesToBase64 } from '@/lib/bytes';
import type { PickedFile } from '@/lib/types';
import { uploadTemplateAction } from '../actions/upload-template';
import { validateDocx } from '../lib/document-templates';
import type { UseTemplateFileMutationResult } from '../types';

// Validates and uploads a type's .docx; resolves with an error message or null
export const useUploadTemplate = (): UseTemplateFileMutationResult => {
  const run = useCallback(async (ref: string, code: string, file?: PickedFile): Promise<string | null> => {
    if (!file) return null;
    const problem = validateDocx(file);
    if (problem) return problem;
    const result = await uploadTemplateAction(ref, code, bytesToBase64(file.bytes), file.name);
    return result.ok ? null : result.message;
  }, []);
  return { run };
};
