'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import type { ActionResult } from '@/lib/api/types';
import { getTenantUsersAction } from '../actions/get-tenant-users';
import type { TenantUserList } from '../types';

const NOTHING: Promise<ActionResult<null>> = Promise.resolve({ ok: true, data: null });

// The entity's SGD users; null `ref` (entity not loaded yet) loads nothing
export const useGetTenantUsers = (ref: string | null): ActionQueryState<TenantUserList | null> => useActionQuery<TenantUserList | null>(() => (ref ? getTenantUsersAction(ref) : NOTHING), [ref]);
