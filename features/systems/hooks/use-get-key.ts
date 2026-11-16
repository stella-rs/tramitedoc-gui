'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import type { ActionResult } from '@/lib/api/types';
import { getKeyAction } from '../actions/get-key';
import type { ApiKeyDetail } from '../types';

const NOTHING: Promise<ActionResult<null>> = Promise.resolve({ ok: true, data: null });

// One key (UUID or slug) with its domains; null `ref` loads nothing
export const useGetKey = (ref: string | null): ActionQueryState<ApiKeyDetail | null> => useActionQuery<ApiKeyDetail | null>(() => (ref ? getKeyAction(ref) : NOTHING), [ref]);
