import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { certificateValidity } from '../lib/subjects';
import type { CertificateValidityProps } from '../types';

// Active/expired/expiring badge of a stored certificate
export const CertificateValidity = ({ certificate }: CertificateValidityProps): JSX.Element => {
  const { state, days } = certificateValidity(certificate);
  if (state === 'inactive') return <Badge variant="outline">Desactivado</Badge>;
  if (state === 'expired') return <Badge variant="destructive">Vencido</Badge>;
  if (state === 'expiring') return <Badge variant="warning">Vence en {days} d</Badge>;
  return <Badge variant="success">Vigente</Badge>;
};
