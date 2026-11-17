'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import { getTenantsAction } from '../actions/get-tenants';
import type { TenantList } from '../types';

export const useGetTenants = (): ActionQueryState<TenantList> => useActionQuery(getTenantsAction, []);
