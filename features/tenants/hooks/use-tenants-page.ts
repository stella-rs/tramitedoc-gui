'use client';

import { useMemo, useState } from 'react';
import { filterTenants } from '../lib/tenant-form';
import type { UseTenantsPageResult } from '../types';
import { useGetTenants } from './use-get-tenants';

// Entities list with search
export const useTenantsPage = (): UseTenantsPageResult => {
  const query = useGetTenants();
  const [search, setSearch] = useState('');
  const rows = useMemo(() => filterTenants(query.data?.tenants ?? [], search), [query.data, search]);
  const error = query.error?.status === 404 ? 'Esta versión de tramitedoc-api no tiene entidades: actualízala.' : query.error;
  return { query, rows, search, setSearch, error };
};
