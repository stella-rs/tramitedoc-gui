'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import { getAuditAction } from '../actions/get-audit';
import type { AuditPage, AuditQuery } from '../types';

export const useGetAudit = (query: AuditQuery): ActionQueryState<AuditPage> => useActionQuery(() => getAuditAction(query), [query]);
