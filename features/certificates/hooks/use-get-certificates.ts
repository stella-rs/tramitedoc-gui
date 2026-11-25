'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import { getCertificatesAction } from '../actions/get-certificates';
import type { CertificateListFilter, ServerCertificateList } from '../types';

// Every certificate, or those of one entity and/or only the test ones
export const useGetCertificates = (filter: CertificateListFilter = {}): ActionQueryState<ServerCertificateList> => useActionQuery(() => getCertificatesAction(filter), [filter.tenantId, filter.isTest]);
