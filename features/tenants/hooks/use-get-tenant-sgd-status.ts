'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import type { ActionResult } from '@/lib/api/types';
import { getTenantSgdStatusAction } from '../actions/get-tenant-sgd-status';
import type { SgdStatusList } from '../types';

const NOTHING: Promise<ActionResult<null>> = Promise.resolve({ ok: true, data: null });

// The SGD sync reports of the entity; null `ref` (entity not loaded yet) loads nothing
export const useGetTenantSgdStatus = (ref: string | null): ActionQueryState<SgdStatusList | null> => useActionQuery<SgdStatusList | null>(() => (ref ? getTenantSgdStatusAction(ref) : NOTHING), [ref]);
