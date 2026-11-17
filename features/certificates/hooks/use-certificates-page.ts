'use client';

import { useCallback, useMemo, useState } from 'react';
import { EMPTY_FILTERS, countByValidity, filterCertificates } from '../lib/certificate-filters';
import type { CertificateFilters, UseCertificatesPageResult } from '../types';
import { useTenantOptions } from '@/features/tenants/hooks/use-tenant-options';
import type { ServerCertificate } from '../types';
import { useGetCertificates } from './use-get-certificates';

// Certificates list with search, status filter and expiry order
export const useCertificatesPage = (): UseCertificatesPageResult => {
  const query = useGetCertificates();
  const [filters, setFilters] = useState<CertificateFilters>(EMPTY_FILTERS);
  const certs = useMemo(() => query.data?.certificates ?? [], [query.data]);
  const rows = useMemo(() => filterCertificates(certs, filters), [certs, filters]);
  const counts = useMemo(() => countByValidity(certs), [certs]);
  const setFilter = useCallback((patch: Partial<CertificateFilters>): void => setFilters((f) => ({ ...f, ...patch })), []);
  const { tenants, nameOf } = useTenantOptions();
  const tenantName = useCallback((c: ServerCertificate): string => nameOf(c.tenant_id), [nameOf]);
  return { query, rows, counts, filters, setFilter, tenantName, tenants };
};
