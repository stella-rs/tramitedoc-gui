'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import { getCertificateSummaryAction } from '../actions/get-certificate-summary';
import type { HomeCertificateList } from '../types';

export const useGetCertificateSummary = (): ActionQueryState<HomeCertificateList> => useActionQuery(getCertificateSummaryAction, []);
