'use client';

import { Ban, Globe, ImageOff, Pencil } from 'lucide-react';
import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { KeyStatusBadge } from '@/features/systems/components/key-status-badge';
import { SystemFact } from '@/features/systems/components/system-fact';
import { formatDateTime } from '@/lib/format';
import { useSgdKeyCard } from '../hooks/use-sgd-key-card';
import type { SgdKeyCardProps } from '../types';
import { SgdSyncDetails } from './sgd-sync-details';

// One SGD credential of the entity: status, signer, domains, dates, its actions and a notice when it overrides the entity logos
export const SgdKeyCard = ({ apiKey, current, report, onEdit, onDomains, onRevoke }: SgdKeyCardProps): JSX.Element => {
  const c = useSgdKeyCard(apiKey);

  return (
    <article className="space-y-4 rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            {apiKey.name}
            <KeyStatusBadge apiKey={apiKey} />
            {current && <Badge variant="default">En uso</Badge>}
          </h3>
          <p className="font-mono text-[11px] text-muted-foreground" title={`ID: ${apiKey.id}`}>
            {apiKey.slug || apiKey.id}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={onDomains}>
            <Globe size={13} /> Dominios
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5" disabled={!apiKey.is_active} onClick={onEdit}>
            <Pencil size={13} /> Editar
          </Button>
          <Button variant="destructive" size="sm" className="gap-1.5" disabled={!apiKey.is_active} onClick={onRevoke}>
            <Ban size={13} /> Revocar
          </Button>
        </div>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SystemFact label="Firmante">
          <Badge variant={apiKey.require_signer ? 'default' : 'outline'}>{apiKey.require_signer ? 'Exige usuario de Zitadel' : 'No exigido'}</Badge>
        </SystemFact>
        <SystemFact label="Dominios de los .pfx">
          <span className="space-y-1">
            <Badge variant={apiKey.check_domains ? 'secondary' : 'outline'}>{apiKey.check_domains ? 'Solo dominios permitidos' : 'No se validan'}</Badge>
            {c.domains && c.domains.length > 0 && (
              <span className="flex flex-wrap gap-1">
                {c.domains.map((d) => (
                  <code key={d.domain} className="rounded border bg-surface px-1.5 py-0.5 font-mono text-[11px]">
                    {d.domain}
                  </code>
                ))}
              </span>
            )}
          </span>
        </SystemFact>
        <SystemFact label="Creada">{formatDateTime(apiKey.created_at)}</SystemFact>
        <SystemFact label="Último uso">{apiKey.last_used_at ? formatDateTime(apiKey.last_used_at) : 'Nunca'}</SystemFact>
        <SystemFact label="Vence">{apiKey.expires_at ? formatDateTime(apiKey.expires_at) : 'No vence'}</SystemFact>
      </dl>

      <SgdSyncDetails report={report} />

      {!!c.ownLogoCount && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning/20 bg-warning/10 p-3 text-xs text-warning">
          <span>Este SGD tiene logos propios que reemplazan a los de la entidad ({c.ownLogoCount}).</span>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={(): void => c.setClearingLogos(true)}>
            <ImageOff size={13} /> Usar los de la entidad
          </Button>
        </div>
      )}

      <ConfirmDialog open={c.clearingLogos} onOpenChange={c.setClearingLogos} title="Quitar logos propios" destructive confirmLabel="Quitar logos" description={<p>Se borran los logos propios de «{apiKey.name}». Al firmar usará los logos de la entidad (o el logo por defecto donde la entidad no tenga).</p>} onConfirm={c.clearOwnLogos} />
    </article>
  );
};
