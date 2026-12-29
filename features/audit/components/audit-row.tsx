import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { Td, Tr } from '@/components/ui/table';
import { formatDateTime } from '@/lib/format';
import { actionLabel, actorOf, subjectOf } from '../lib/audit-labels';
import type { AuditRowProps } from '../types';

const NONE = <span className="text-muted-foreground">—</span>;

// One record of the audit log: a signature, or a change, test or rejected attempt
export const AuditRow = ({ entry: e }: AuditRowProps): JSX.Element => {
  const actor = actorOf(e);
  const subject = subjectOf(e);

  return (
    <Tr>
      <Td className="text-xs whitespace-nowrap">{formatDateTime(e.ts)}</Td>
      <Td className="text-xs">
        {actor ? (
          <div title={e.signer?.email || e.actor?.email || undefined}>
            <p className="font-medium">{actor.name}</p>
            <p className="text-[11px] text-muted-foreground">{actor.note}</p>
          </div>
        ) : (
          <span className="text-muted-foreground">Sin permiso de administrador</span>
        )}
      </Td>
      <Td className="text-xs font-medium" title={e.action}>
        {actionLabel(e.action)}
      </Td>
      <Td className="text-xs">
        {subject.title ? (
          <div className="max-w-72">
            <p className="truncate" title={subject.title}>
              {subject.title}
            </p>
            {subject.note && (
              <p className="truncate text-[11px] text-muted-foreground" title={e.pdf_hash ?? subject.note}>
                {subject.note}
              </p>
            )}
          </div>
        ) : (
          subject.note || NONE
        )}
      </Td>
      <Td className="text-xs">
        <p>{e.tenant_name ?? (e.tenant_id ? 'Entidad eliminada' : (e.key_name ?? NONE))}</p>
        {e.tenant_name && e.key_name && actor?.name !== e.key_name && <p className="text-[11px] text-muted-foreground">{e.key_name}</p>}
      </Td>
      <Td className="font-mono text-[11px]">{e.client_ip ?? NONE}</Td>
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
};
