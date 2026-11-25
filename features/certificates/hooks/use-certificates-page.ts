'use client';

import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import { EMPTY_FILTERS, countByValidity, filterCertificates, tenantFilterFromSearch } from '../lib/certificate-filters';
import type { CertificateFilters, UseCertificatesPageResult } from '../types';
import { useTenantOptions } from '@/features/tenants/hooks/use-tenant-options';
import type { ServerCertificate } from '../types';
import { useGetCertificates } from './use-get-certificates';

const noSubscribe = (): (() => void) => (): void => {};
const getSearchTenant = (): string => tenantFilterFromSearch(window.location.search);
// Prerendered without a query string: every entity
const getServerTenant = (): string => 'all';

// Certificates list with search, status/use/entity filters (the entity can come from ?tenant=) and expiry order
export const useCertificatesPage = (): UseCertificatesPageResult => {
  const query = useGetCertificates();
  const [picked, setPicked] = useState<CertificateFilters>(EMPTY_FILTERS);
  // An entity chosen in the select wins over the one in the URL
  const [tenantPick, setTenantPick] = useState<string | null>(null);
  const urlTenant = useSyncExternalStore(noSubscribe, getSearchTenant, getServerTenant);
  const filters = useMemo((): CertificateFilters => ({ ...picked, tenant: tenantPick ?? urlTenant }), [picked, tenantPick, urlTenant]);
  const certs = useMemo(() => query.data?.certificates ?? [], [query.data]);
  const rows = useMemo(() => filterCertificates(certs, filters), [certs, filters]);
  const counts = useMemo(() => countByValidity(certs), [certs]);
  const setFilter = useCallback((patch: Partial<CertificateFilters>): void => {
    if (patch.tenant !== undefined) setTenantPick(patch.tenant);
    setPicked((f) => ({ ...f, ...patch }));
  }, []);
  const { tenants, nameOf } = useTenantOptions();
  const tenantName = useCallback((c: ServerCertificate): string => nameOf(c.tenant_id), [nameOf]);
  return { query, rows, counts, filters, setFilter, tenantName, tenants };
};
