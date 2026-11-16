'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import { getAuditAction } from '../actions/get-audit';
import type { AuditPage, AuditQuery } from '../types';

export const useGetAudit = ({ limit, offset }: AuditQuery): ActionQueryState<AuditPage> => useActionQuery(() => getAuditAction({ limit, offset }), [limit, offset]);
