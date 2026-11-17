'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { sortKeys } from '../lib/key-status';
import { systemPath } from '../lib/slug';
import type { ApiKey, UseSystemsPageResult } from '../types';
import { useGetKeys } from './use-get-keys';
import { useTenantOptions } from '@/features/tenants/hooks/use-tenant-options';
import { useRevokeKey } from './use-revoke-key';

// The systems list: sorted keys, dialogs and revocation
export const useSystemsPage = (): UseSystemsPageResult => {
  const router = useRouter();
  const query = useGetKeys();
  const { revokeKey } = useRevokeKey();
  const { nameOf } = useTenantOptions();
  const tenantName = useCallback((key: ApiKey): string => nameOf(key.tenant_id), [nameOf]);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ApiKey | null>(null);
  const [domainsOf, setDomainsOf] = useState<ApiKey | null>(null);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);
  const { reload } = query;

  const keys = useMemo(() => sortKeys(query.data?.keys ?? []), [query.data]);

  const open = useCallback(
    (key: ApiKey): void => {
      const path = systemPath(key);
      if (path) router.push(path);
    },
    [router],
  );

  const confirmRevoke = useCallback(async (): Promise<string | null> => {
    const failure = revoking ? await revokeKey(revoking.id) : null;
    reload();
    return failure;
  }, [revoking, revokeKey, reload]);

  return {
    keys,
    tenantName,
    total: query.data?.total ?? null,
    loading: query.loading,
    loaded: !!query.data,
    error: query.error,
    reload,
    outdated: keys.some((k) => !systemPath(k)),
    open,
    creating,
    setCreating,
    editing,
    setEditing,
    domainsOf,
    setDomainsOf,
    revoking,
    setRevoking,
    confirmRevoke,
  };
};
