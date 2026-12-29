import type { JSX } from 'react';
import type { CertificateHolderProps } from '../types';

// Whose the certificate is: the SGD user with its DNI. `holder_name` is absent in an older API, null when nobody has that DNI
export const CertificateHolder = ({ certificate: c }: CertificateHolderProps): JSX.Element => (
  <>
    {c.holder_name && <p className="text-xs font-medium">{c.holder_name}</p>}
    <p className="font-mono text-xs">{c.dni || '—'}</p>
    {c.dni && c.tenant_id && c.holder_name === null && !c.is_test && <p className="text-[11px] text-warning">No figura entre los usuarios del SGD</p>}
  </>
);
