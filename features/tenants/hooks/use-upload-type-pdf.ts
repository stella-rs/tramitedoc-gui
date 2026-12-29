'use client';

import { useCallback } from 'react';
import { bytesToBase64 } from '@/lib/bytes';
import type { PickedFile } from '@/lib/types';
import { putTemplatePdfAction } from '../actions/put-template-pdf';
import { validateTypePdf } from '../lib/document-templates';
import type { UseTemplateFileMutationResult } from '../types';

// Validates and uploads a type's PDF; resolves with an error message or null
export const useUploadTypePdf = (): UseTemplateFileMutationResult => {
  const run = useCallback(async (ref: string, code: string, file?: PickedFile): Promise<string | null> => {
    if (!file) return null;
    const problem = validateTypePdf(file);
    if (problem) return problem;
    const result = await putTemplatePdfAction(ref, code, bytesToBase64(file.bytes), file.name);
    return result.ok ? null : result.message;
  }, []);
  return { run };
};
