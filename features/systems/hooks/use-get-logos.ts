'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import type { ActionResult } from '@/lib/api/types';
import { getLogosAction } from '../actions/get-logos';
import type { SystemLogoList } from '../types';

const NOTHING: Promise<ActionResult<null>> = Promise.resolve({ ok: true, data: null });

// The system's logo metadata; null `id` (key not loaded yet) loads nothing
export const useGetLogos = (id: string | null): ActionQueryState<SystemLogoList | null> => useActionQuery<SystemLogoList | null>(() => (id ? getLogosAction(id) : NOTHING), [id]);
