'use client';

import { useMemo, useState } from 'react';
import { stampRows } from '../lib/doc-type-stamps';
import type { DocTypeStamp, Tenant, TenantStampsProps, UseTenantStampsResult } from '../types';
import { useDeleteDocTypeStamp } from './use-delete-doc-type-stamp';
import { useGetDocTypeStamps } from './use-get-doc-type-stamps';

// Sellos tab: the entity's fixed stamp positions with the SGD catalog names, the dialog and the delete confirmation
export const useTenantStamps = (tenant: Tenant, types: TenantStampsProps['types']): UseTenantStampsResult => {
  const query = useGetDocTypeStamps(tenant.id);
  const { run: remove } = useDeleteDocTypeStamp();
  const [dialog, setDialog] = useState<{ stamp: DocTypeStamp | null } | null>(null);
  const [deleting, setDeleting] = useState<DocTypeStamp | null>(null);

  const catalog = useMemo(() => types.data?.types ?? [], [types.data]);
  const stamps = useMemo(() => query.data?.stamps ?? [], [query.data]);
  const rows = useMemo(() => stampRows(stamps, catalog), [stamps, catalog]);
  const outdated = query.error?.status === 404;
  const { reload } = query;

  return {
    outdated,
    loading: query.loading && !query.data,
    error: outdated ? null : query.error,
    rows,
    types: catalog,
    emptyCatalog: !!types.data && catalog.length === 0,
    dialog,
    openNew: (): void => setDialog({ stamp: null }),
    openEdit: (stamp): void => setDialog({ stamp }),
    closeDialog: (): void => setDialog(null),
    deleting,
    askDelete: setDeleting,
    cancelDelete: (): void => setDeleting(null),
    confirmDelete: async (): Promise<string | null> => {
      const failure = deleting ? await remove(tenant.id, deleting.code, deleting.stamp_style) : null;
      if (!failure) reload();
      return failure;
    },
    reload,
  };
};
