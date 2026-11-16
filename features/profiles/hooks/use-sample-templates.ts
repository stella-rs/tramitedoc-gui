'use client';

import { useCallback, useMemo, useState } from 'react';
import { getTestTemplatePdfAction } from '@/features/systems/actions/get-test-template-pdf';
import { useGetTestTemplates } from '@/features/systems/hooks/use-get-test-templates';
import { base64ToBytes } from '@/lib/bytes';
import type { PickedFile } from '@/lib/types';
import { sampleTemplateGroups } from '../lib/sample-templates';
import type { UseSampleTemplatesResult } from '../types';

// The API's bundled templates (SGD ones first) as sample PDFs for the position editor
export const useSampleTemplates = (): UseSampleTemplatesResult => {
  const query = useGetTestTemplates();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const groups = useMemo(() => sampleTemplateGroups(query.data?.templates ?? []), [query.data]);

  const load = useCallback(async (id: string): Promise<PickedFile | null> => {
    setError(null);
    setLoadingId(id);
    const result = await getTestTemplatePdfAction(id);
    setLoadingId(null);
    if (!result.ok) {
      // 404: the running API was built before this template was bundled (it compiles them in)
      setError(result.status === 404 ? `la API en ejecución no incluye «${id}». Reinicia tramitedoc-api para cargar las plantillas nuevas.` : result.message);
      return null;
    }
    return { name: result.data.filename, bytes: base64ToBytes(result.data.pdf_base64), path: null };
  }, []);

  return { groups, available: !query.error && groups.length > 0, loadingId, error, load };
};
