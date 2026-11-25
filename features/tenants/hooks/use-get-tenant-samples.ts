'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import type { ActionResult } from '@/lib/api/types';
import { getTenantSamplesAction } from '../actions/get-tenant-samples';
import type { TenantSampleList } from '../types';

const NOTHING: Promise<ActionResult<null>> = Promise.resolve({ ok: true, data: null });

// The entity's sample PDFs (metadata); null `ref` loads nothing
export const useGetTenantSamples = (ref: string | null): ActionQueryState<TenantSampleList | null> => useActionQuery<TenantSampleList | null>(() => (ref ? getTenantSamplesAction(ref) : NOTHING), [ref]);
