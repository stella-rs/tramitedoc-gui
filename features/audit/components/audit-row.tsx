import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { Td, Tr } from '@/components/ui/table';
import { formatDateTime } from '@/lib/format';
import type { AuditRowProps } from '../types';

// One signature of the audit log
export const AuditRow = ({ entry: e, owner }: AuditRowProps): JSX.Element => (
  <Tr>
    <Td className="text-xs whitespace-nowrap">{formatDateTime(e.ts)}</Td>
    <Td className="text-sm">{owner || <span className="text-muted-foreground">—</span>}</Td>
    <Td className="text-xs">
      {e.signer ? (
        <div title={e.signer.email}>
          <p className="font-medium">{e.signer.name || e.signer.sub}</p>
          <p className="text-[11px] text-muted-foreground">
            DNI {e.signer.dni || '—'}
            {e.signer.mfa && ' · 2FA'}
          </p>
        </div>
      ) : (
        <span className="text-muted-foreground" title={e.cert_subject}>
          —
        </span>
      )}
    </Td>
    <Td className="font-mono text-xs">{e.action}</Td>
    <Td className="text-xs">{e.pfx_domain ?? '—'}</Td>
    <Td className="text-xs">{e.pages_stamped ?? '—'}</Td>
    <Td className="font-mono text-[11px]" title={e.pdf_hash ?? undefined}>
      {e.pdf_hash ? `${e.pdf_hash.slice(0, 12)}…` : '—'}
    </Td>
    <Td>
      {e.success ? (
        <Badge variant="success">OK</Badge>
      ) : (
        <div className="space-y-0.5">
          <Badge variant="destructive">Error</Badge>
          {e.error && <p className="max-w-72 text-[11px] text-destructive">{e.error}</p>}
        </div>
      )}
    </Td>
  </Tr>
);
