'use client';

import { useMemo, useState } from 'react';
import type { Certificate } from '@/features/agent/types';
import { filterCertificates } from '../lib/sign-request';
import type { CertificateSearch } from '../types';

// Search box of the certificate list (name or DNI)
export const useCertificateSearch = (certificates: Certificate[]): CertificateSearch => {
  const [search, setSearch] = useState('');
  const filtered = useMemo(() => filterCertificates(certificates, search), [certificates, search]);
  return { search, setSearch, filtered };
};
