'use client';

import { useCallback, useMemo, useState } from 'react';
import { useGetKeys } from '@/features/systems/hooks/use-get-keys';
import { useSgdLabels } from '@/features/tenants/hooks/use-sgd-labels';
import { EMPTY_FILTERS, distinctActions, filterAudit } from '../lib/audit-filters';
import type { AuditEntry, AuditFilters, UseAuditPageResult } from '../types';
import { useGetAudit } from './use-get-audit';

const PAGE_SIZES = [25, 50, 100, 200];

// Pagination (server), text/status/action filters over the loaded page, and each entry's entity SGD
export const useAuditPage = (): UseAuditPageResult => {
  const [limit, setLimitState] = useState(50);
  const [offset, setOffset] = useState(0);
  const [filters, setFilters] = useState<AuditFilters>(EMPTY_FILTERS);
  const query = useGetAudit({ limit, offset });
  const keysQuery = useGetKeys();
  const keys = useMemo(() => keysQuery.data?.keys ?? [], [keysQuery.data]);
  const labelOf = useSgdLabels(keys);
  const ownerOf = useCallback((e: AuditEntry): string => labelOf(e.api_key_id, e.key_name), [labelOf]);

  const entries = useMemo(() => query.data?.audit ?? [], [query.data]);
  const actions = useMemo(() => distinctActions(entries), [entries]);
  const rows = useMemo(() => filterAudit(entries, filters, ownerOf), [entries, filters, ownerOf]);

  const setFilter = useCallback((patch: Partial<AuditFilters>): void => setFilters((f) => ({ ...f, ...patch })), []);
  // A new page size starts over at the first record
  const setLimit = useCallback((n: number): void => {
    setLimitState(n);
    setOffset(0);
  }, []);

  return {
    query,
    ownerOf,
    entries,
    rows,
    actions,
    filters,
    setFilter,
    limit,
    offset,
    pageSizes: PAGE_SIZES,
    setLimit,
    hasPrevious: offset > 0,
    hasNext: entries.length === limit,
    previous: (): void => setOffset(Math.max(0, offset - limit)),
    next: (): void => setOffset(offset + limit),
  };
};
