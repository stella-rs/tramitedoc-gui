'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import type { ActionResult } from '@/lib/api/types';
import { getCertificatesAction } from '../actions/get-certificates';
import type { ServerCertificateList } from '../types';

const NOTHING: Promise<ActionResult<null>> = Promise.resolve({ ok: true, data: null });

// Every certificate of one entity (test and real); null `tenantId` (entity not loaded yet) loads nothing
export const useGetTenantCertificates = (tenantId: string | null): ActionQueryState<ServerCertificateList | null> => useActionQuery<ServerCertificateList | null>(() => (tenantId ? getCertificatesAction({ tenantId }) : NOTHING), [tenantId]);
