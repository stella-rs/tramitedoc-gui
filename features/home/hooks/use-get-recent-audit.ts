'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import type { AuditPage } from '@/features/audit/types';
import { getRecentAuditAction } from '../actions/get-recent-audit';

export const useGetRecentAudit = (): ActionQueryState<AuditPage> => useActionQuery(getRecentAuditAction, []);
