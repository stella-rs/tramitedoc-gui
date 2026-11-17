'use client';

import { useCallback, useMemo } from 'react';
import type { UseTenantOptionsResult } from '../types';
import { useGetTenants } from './use-get-tenants';

// Entities for the selects and columns of other modules; hidden on an API older than entities (no list)
export const useTenantOptions = (): UseTenantOptionsResult => {
  const query = useGetTenants();
  const tenants = useMemo(() => [...(query.data?.tenants ?? [])].sort((a, b) => a.name.localeCompare(b.name)), [query.data]);
  const names = useMemo(() => new Map(tenants.map((t) => [t.id, t.name])), [tenants]);
  const nameOf = useCallback((id: string | null | undefined): string => (id ? (names.get(id) ?? '') : ''), [names]);
  return { tenants, loading: query.loading, available: !!query.data, nameOf };
};
