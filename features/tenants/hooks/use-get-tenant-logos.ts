'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import type { ActionResult } from '@/lib/api/types';
import type { SystemLogoList } from '@/features/systems/types';
import { getTenantLogosAction } from '../actions/get-tenant-logos';

const NOTHING: Promise<ActionResult<null>> = Promise.resolve({ ok: true, data: null });

// The entity's logo metadata; null `ref` (entity not loaded yet) loads nothing
export const useGetTenantLogos = (ref: string | null): ActionQueryState<SystemLogoList | null> => useActionQuery<SystemLogoList | null>(() => (ref ? getTenantLogosAction(ref) : NOTHING), [ref]);
