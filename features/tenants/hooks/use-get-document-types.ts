'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import type { ActionResult } from '@/lib/api/types';
import { getDocumentTypesAction } from '../actions/get-document-types';
import type { DocumentTypeList } from '../types';

const NOTHING: Promise<ActionResult<null>> = Promise.resolve({ ok: true, data: null });

// The SGD document types of the entity; null `ref` loads nothing
export const useGetDocumentTypes = (ref: string | null): ActionQueryState<DocumentTypeList | null> => useActionQuery<DocumentTypeList | null>(() => (ref ? getDocumentTypesAction(ref) : NOTHING), [ref]);
