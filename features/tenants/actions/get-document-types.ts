import { apiRequest, enc } from '@/lib/api/client';
import type { ActionResult } from '@/lib/api/types';
import type { DocumentTypeList } from '../types';

// GET /api/admin/tenants/{ref}/document-types: the SGD catalog with each type's template, test PDF and guide, plus orphan templates
export const getDocumentTypesAction = (ref: string): Promise<ActionResult<DocumentTypeList>> => apiRequest<DocumentTypeList>(`/api/admin/tenants/${enc(ref)}/document-types`);
