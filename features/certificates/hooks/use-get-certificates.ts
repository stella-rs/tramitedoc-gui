'use client';

import { useActionQuery } from '@/hooks/use-action-query';
import type { ActionQueryState } from '@/hooks/types';
import { getCertificatesAction } from '../actions/get-certificates';
import type { ServerCertificateList } from '../types';

export const useGetCertificates = (): ActionQueryState<ServerCertificateList> => useActionQuery(getCertificatesAction, []);
