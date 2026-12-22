'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import type { ActionResult } from '@/lib/api/types';
import { getDocTypeStampsAction } from '../actions/get-doc-type-stamps';
import type { DocTypeStampList } from '../types';

const NOTHING: Promise<ActionResult<null>> = Promise.resolve({ ok: true, data: null });

// The fixed stamp positions of the entity; null `ref` loads nothing
export const useGetDocTypeStamps = (ref: string | null): ActionQueryState<DocTypeStampList | null> => useActionQuery<DocTypeStampList | null>(() => (ref ? getDocTypeStampsAction(ref) : NOTHING), [ref]);
