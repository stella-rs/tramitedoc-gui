'use client';

import { useMemo, useState } from 'react';
import { MAX_USER_ROWS, tenantUserRows } from '../lib/tenant-users';
import type { TenantUsersProps, UseTenantUsersResult } from '../types';

// Usuarios tab: the entity's SGD users with their certificates, and the search
export const useTenantUsers = ({ users, certificates }: Pick<TenantUsersProps, 'users' | 'certificates'>): UseTenantUsersResult => {
  const [search, setSearch] = useState('');
  const list = users.data?.users;
  const certs = certificates.data?.certificates;
  const found = useMemo(() => tenantUserRows(list ?? [], certs ?? [], search), [list, certs, search]);
  const outdated = users.error?.status === 404;

  return {
    rows: found.slice(0, MAX_USER_ROWS),
    found: found.length,
    total: list?.length ?? 0,
    search,
    setSearch,
    loading: users.loading && !users.data,
    outdated,
    error: outdated ? null : (users.error ?? certificates.error),
  };
};
