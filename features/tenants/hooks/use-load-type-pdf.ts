'use client';

import { useCallback } from 'react';
import { base64ToBytes } from '@/lib/bytes';
import { getTemplatePdfAction } from '../actions/get-template-pdf';
import type { UseLoadTypePdfResult } from '../types';

// The PDF a type is test-signed with (uploaded, else generated), ready for the preview dialog; a string is an error
export const useLoadTypePdf = (): UseLoadTypePdfResult => {
  const load = useCallback(async (ref: string, code: string, title: string): ReturnType<UseLoadTypePdfResult['load']> => {
    const result = await getTemplatePdfAction(ref, code);
    if (!result.ok) return result.message;
    const { filename, docx_sha256, pdf_base64 } = result.data;
    return { title, description: docx_sha256 ? 'PDF generado desde la plantilla .docx' : 'PDF subido para las pruebas', filename, bytes: base64ToBytes(pdf_base64) };
  }, []);
  return { load };
};
