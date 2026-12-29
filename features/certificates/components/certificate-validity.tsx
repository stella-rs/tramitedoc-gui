import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { certificateValidity } from '../lib/subjects';
import type { CertificateValidityProps } from '../types';

// Active/expired/expiring badge
const ValidityBadge = ({ certificate }: CertificateValidityProps): JSX.Element => {
  const { state, days } = certificateValidity(certificate);
  if (state === 'inactive') return <Badge variant="outline">Desactivado</Badge>;
  if (state === 'expired') return <Badge variant="destructive">Vencido</Badge>;
  if (state === 'expiring') return <Badge variant="warning">Vence en {days} d</Badge>;
  return <Badge variant="success">Vigente</Badge>;
};

// State of a stored certificate and whether signing with it asks for a key (unknown on an older API)
export const CertificateValidity = ({ certificate }: CertificateValidityProps): JSX.Element => (
  <span className="flex flex-wrap gap-1">
    <ValidityBadge certificate={certificate} />
    {certificate.has_key !== undefined && <Badge variant="outline">{certificate.has_key ? 'Con clave' : 'Sin clave'}</Badge>}
  </span>
);
