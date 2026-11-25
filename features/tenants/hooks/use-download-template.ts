'use client';

import { useCallback } from 'react';
import { base64ToBytes } from '@/lib/bytes';
import { saveFile } from '@/lib/save-file';
import { getTemplateAction } from '../actions/get-template';
import type { UseTemplateFileMutationResult } from '../types';

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

// Downloads a type's .docx (also an orphan's); resolves with an error message or null
export const useDownloadTemplate = (): UseTemplateFileMutationResult => {
  const run = useCallback(async (ref: string, code: string): Promise<string | null> => {
    const result = await getTemplateAction(ref, code);
    if (!result.ok) return result.message;
    await saveFile(base64ToBytes(result.data.docx_base64), result.data.filename || `${code}.docx`, 'docx', DOCX_MIME);
    return null;
  }, []);
  return { run };
};
