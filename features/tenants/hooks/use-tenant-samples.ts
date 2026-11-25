'use client';

import { useCallback, useMemo, useState } from 'react';
import type { ActionQueryState } from '@/hooks/types';
import { useGetTestTemplatePdfs } from '@/features/systems/hooks/use-get-test-template-pdfs';
import type { ApiKey, PreviewDoc, SystemProfile } from '@/features/systems/types';
import { guideGroups, guideLabel } from '../lib/sample-guide';
import type { SampleRow, Tenant, TenantSample, TenantSampleList, UseTenantSamplesResult } from '../types';
import { useDeleteSample } from './use-delete-sample';

// Plantillas de prueba tab: the entity's samples with thumbnails and guides, preview, upload/edit/delete dialogs
export const useTenantSamples = (tenant: Tenant, query: ActionQueryState<TenantSampleList | null>, profiles: SystemProfile[], systems: ApiKey[]): UseTenantSamplesResult => {
  const { remove } = useDeleteSample();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<TenantSample | null>(null);
  const [deleting, setDeleting] = useState<TenantSample | null>(null);
  const [preview, setPreview] = useState<PreviewDoc | null>(null);
  const samples = useMemo(() => [...(query.data?.samples ?? [])].sort((a, b) => a.name.localeCompare(b.name)), [query.data]);
  const pdfs = useGetTestTemplatePdfs(
    useMemo(() => samples.map((s) => ({ id: s.id, source: 'tenant' as const })), [samples]),
    tenant.id,
  );
  const { reload } = query;

  const rows: SampleRow[] = samples.map((sample) => ({ sample, pdf: pdfs[sample.id], guideLabel: guideLabel(sample, profiles, systems) }));

  const confirmDelete = useCallback(async (): Promise<string | null> => {
    if (!deleting) return null;
    const failure = await remove(tenant.id, deleting.id);
    if (!failure) reload();
    return failure;
  }, [deleting, remove, tenant.id, reload]);

  const openPreview = (row: SampleRow): void => {
    if (row.pdf?.status === 'ready') setPreview({ title: row.sample.name, description: [row.sample.description, row.guideLabel].filter(Boolean).join(' · '), filename: row.sample.filename || `${row.sample.name}.pdf`, bytes: row.pdf.bytes });
  };

  const outdated = query.error?.status === 404;

  return {
    rows,
    loading: query.loading,
    loaded: !!query.data,
    outdated,
    error: outdated ? null : query.error,
    guideGroups: useMemo(() => guideGroups(profiles, systems), [profiles, systems]),
    creating,
    setCreating,
    editing,
    setEditing,
    deleting,
    setDeleting,
    confirmDelete,
    preview,
    openPreview,
    closePreview: (): void => setPreview(null),
    reload,
  };
};
