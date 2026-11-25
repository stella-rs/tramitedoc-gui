'use client';

import { useEffect, useState } from 'react';
import { getTenantSampleAction } from '@/features/tenants/actions/get-tenant-sample';
import { base64ToBytes } from '@/lib/bytes';
import { getTestTemplatePdfAction } from '../actions/get-test-template-pdf';
import type { TemplatePdf, TestTemplate } from '../types';

// Each template's PDF, once, for its thumbnail and preview: bundled ones from the API, entity samples from `tenant`; not in the map yet = loading
export const useGetTestTemplatePdfs = (templates: Pick<TestTemplate, 'id' | 'source'>[], tenant?: string | null): Record<string, TemplatePdf> => {
  const [pdfs, setPdfs] = useState<Record<string, TemplatePdf>>({});
  const idsKey = templates.map((t) => `${t.source === 'tenant' ? 'tenant' : 'builtin'}:${t.id}`).join('|');

  useEffect(() => {
    let cancelled = false;
    for (const entry of idsKey ? idsKey.split('|') : []) {
      const [source, id] = entry.split(/:(.*)/s) as [string, string];
      if (source === 'tenant' && !tenant) continue;
      const load = source === 'tenant' && tenant ? getTenantSampleAction(tenant, id) : getTestTemplatePdfAction(id);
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
