'use client';

import { useEffect, useState } from 'react';
import { getTemplatePdfAction } from '@/features/tenants/actions/get-template-pdf';
import { getTenantSampleAction } from '@/features/tenants/actions/get-tenant-sample';
import { base64ToBytes } from '@/lib/bytes';
import { getTestTemplatePdfAction } from '../actions/get-test-template-pdf';
import type { TemplatePdf, TestTemplate } from '../types';

// Each template's PDF, once, for its thumbnail and preview: bundled ones from the API, samples and document types from `tenant`; not in the map yet = loading
export const useGetTestTemplatePdfs = (templates: Pick<TestTemplate, 'id' | 'source'>[], tenant?: string | null): Record<string, TemplatePdf> => {
  const [pdfs, setPdfs] = useState<Record<string, TemplatePdf>>({});
  const idsKey = templates.map((t) => `${t.source ?? 'builtin'}:${t.id}`).join('|');

  useEffect(() => {
    let cancelled = false;
    for (const entry of idsKey ? idsKey.split('|') : []) {
      const [source, id] = entry.split(/:(.*)/s) as [string, string];
      if (source !== 'builtin' && !tenant) continue;
      const load = !tenant || source === 'builtin' ? getTestTemplatePdfAction(id) : source === 'doc_type' ? getTemplatePdfAction(tenant, id) : getTenantSampleAction(tenant, id);
      void load.then((result): void => {
        if (cancelled) return;
        const pdf: TemplatePdf = result.ok ? { status: 'ready', bytes: base64ToBytes(result.data.pdf_base64) } : { status: 'failed', error: result.message, outdated: result.status === 404 };
        setPdfs((cur) => ({ ...cur, [id]: pdf }));
      });
    }
    return (): void => {
      cancelled = true;
    };
  }, [idsKey, tenant]);

  return pdfs;
};
