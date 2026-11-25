'use client';

import { KeyRound } from 'lucide-react';
import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { KeyStatusBadge } from '@/features/systems/components/key-status-badge';
import { SystemFact } from '@/features/systems/components/system-fact';
import { SystemFactCard } from '@/features/systems/components/system-fact-card';
import { formatDateTime } from '@/lib/format';
import { timeAgo } from '@/features/home/lib/home-stats';
import { currentSgdKey } from '../lib/sgd-keys';
import { reportFor, syncState } from '../lib/sgd-sync';
import type { SgdStatusCardProps } from '../types';
import { SgdSyncBadge } from './sgd-sync-badge';

// Summary of the entity's SGD credential: the one in use, or a call to create it
export const SgdStatusCard = ({ keys, reports, loading, onManage }: SgdStatusCardProps): JSX.Element => {
  const current = currentSgdKey(keys);
  const report = current ? reportFor(reports, current.id) : undefined;
  return (
    <SystemFactCard
      title="Credencial del SGD"
      icon={<KeyRound size={15} />}
      action={
        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={onManage}>
          {keys.length ? 'Gestionar' : 'Crear'}
        </Button>
      }
    >
      {loading ? (
        <p className="text-xs text-muted-foreground">Cargando…</p>
      ) : !current ? (
        <p className="text-xs text-muted-foreground">{keys.length ? 'Ninguna credencial activa: el SGD de la entidad no puede firmar.' : 'Aún no tiene credencial: créala en la pestaña SGD.'}</p>
      ) : (
        <>
          <SystemFact label="En uso">
            <span className="flex flex-wrap items-center gap-2">
              {current.name} <KeyStatusBadge apiKey={current} />
            </span>
          </SystemFact>
          <SystemFact label="Firmante">
            <Badge variant={current.require_signer ? 'default' : 'outline'}>{current.require_signer ? 'Exige usuario de Zitadel' : 'No exigido'}</Badge>
          </SystemFact>
          <SystemFact label="Sincronización">
            <span className="flex flex-wrap items-center gap-1.5">
              <SgdSyncBadge state={syncState(report)} />
              {report && (
                <span className="text-xs text-muted-foreground" title={formatDateTime(report.reported_at)}>
                  {timeAgo(report.reported_at)}
                  {report.version && ` · v${report.version}`}
                </span>
              )}
            </span>
          </SystemFact>
          <SystemFact label="Último uso">{current.last_used_at ? formatDateTime(current.last_used_at) : 'Nunca'}</SystemFact>
          <SystemFact label="Vence">{current.expires_at ? formatDateTime(current.expires_at) : 'No vence'}</SystemFact>
          {keys.length > 1 && <p className="text-xs text-muted-foreground">{keys.length} credenciales en total (incluidas revocadas o vencidas).</p>}
        </>
      )}
    </SystemFactCard>
  );
};
