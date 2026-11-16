'use client';

import { useEffect, useState } from 'react';
import { base64ToBytes } from '@/lib/bytes';
import { getTestTemplatePdfAction } from '../actions/get-test-template-pdf';
import type { TemplatePdf } from '../types';

// Each template's PDF, once, for its thumbnail and preview; a template not in the map yet is still loading
export const useGetTestTemplatePdfs = (templateIds: string[]): Record<string, TemplatePdf> => {
  const [pdfs, setPdfs] = useState<Record<string, TemplatePdf>>({});
  const idsKey = templateIds.join('|');

  useEffect(() => {
    let cancelled = false;
    for (const id of idsKey ? idsKey.split('|') : []) {
      void getTestTemplatePdfAction(id).then((result): void => {
        if (cancelled) return;
        const pdf: TemplatePdf = result.ok ? { status: 'ready', bytes: base64ToBytes(result.data.pdf_base64) } : { status: 'failed', error: result.message, outdated: result.status === 404 };
        setPdfs((cur) => ({ ...cur, [id]: pdf }));
      });
    }
    return (): void => {
      cancelled = true;
    };
  }, [idsKey]);

  return pdfs;
};
