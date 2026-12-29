'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useGetTenants } from '@/features/tenants/hooks/use-get-tenants';
import { EMPTY_FILTERS } from '../lib/audit-filters';
import type { AuditFilters, AuditQuery, UseAuditPageResult } from '../types';
import { useGetAudit } from './use-get-audit';

const PAGE_SIZES = [25, 50, 100, 200];
// Wait after the last key before searching
const SEARCH_DELAY_MS = 300;

// Audit log page: filters and pagination, both resolved by the API
export const useAuditPage = (): UseAuditPageResult => {
  const [query, setQuery] = useState<AuditQuery>({ limit: 50, offset: 0, filters: EMPTY_FILTERS });
  const [text, setText] = useState('');
  const page = useGetAudit(query);
  const tenants = useGetTenants();
  const { limit, offset, filters } = query;

  // Any change of filter starts over at the first record
  const setFilter = useCallback((patch: Partial<AuditFilters>): void => setQuery((q) => ({ ...q, offset: 0, filters: { ...q.filters, ...patch } })), []);

  useEffect(() => {
    if (text === filters.text) return undefined;
    const timer = setTimeout(() => setFilter({ text }), SEARCH_DELAY_MS);
    return (): void => clearTimeout(timer);
  }, [text, filters.text, setFilter]);

  const entries = useMemo(() => page.data?.audit ?? [], [page.data]);
  const total = page.data?.total;

  return {
    query: page,
    entries,
    total,
    // Only an API with events sends the total
    outdated: !!page.data && total === undefined,
    tenants: tenants.data?.tenants ?? [],
    text,
    setText,
    filters,
    setFilter,
    limit,
    offset,
    pageSizes: PAGE_SIZES,
    setLimit: (n: number): void => setQuery((q) => ({ ...q, limit: n, offset: 0 })),
    hasPrevious: offset > 0,
    hasNext: total === undefined ? entries.length === limit : offset + entries.length < total,
    previous: (): void => setQuery((q) => ({ ...q, offset: Math.max(0, q.offset - q.limit) })),
    next: (): void => setQuery((q) => ({ ...q, offset: q.offset + q.limit })),
  };
};
