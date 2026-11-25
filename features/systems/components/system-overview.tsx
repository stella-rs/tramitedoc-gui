'use client';

import { Activity, FlaskConical, Globe, ImageIcon, ShieldCheck, Stamp } from 'lucide-react';
import Link from 'next/link';
import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/format';
import { LOGO_KINDS, logoCountHint } from '../lib/logos';
import { countByScope } from '../lib/system-profiles';
import type { SystemOverviewProps } from '../types';
import { SystemFact } from './system-fact';
import { SystemFactCard } from './system-fact-card';
import { SystemIdentifier } from './system-identifier';
import { SystemStatTile } from './system-stat-tile';

// Resumen tab: what the system is, how it is protected, and shortcuts to its logos, profiles and tests
export const SystemOverview = ({ apiKey, tenantName, tenantHref, logoCount, profileRows, onTab, onDomains }: SystemOverviewProps): JSX.Element => {
  const scopes = countByScope(profileRows);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <SystemStatTile label="Logos" icon={<ImageIcon size={18} />} value={logoCount === null ? '—' : `${logoCount} de ${LOGO_KINDS.length}`} hint={logoCountHint(logoCount)} onClick={(): void => onTab('logos')} />
        <SystemStatTile label="Perfiles disponibles" icon={<Stamp size={18} />} value={profileRows.length} hint={`${scopes.propio} propio(s) · ${scopes.global} global(es)`} onClick={(): void => onTab('perfiles')} />
        <SystemStatTile label="Pruebas de firma" icon={<FlaskConical size={18} />} value="Probar firma" hint="Con el certificado de prueba" onClick={(): void => onTab('pruebas')} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SystemFactCard title="Credencial" icon={<ShieldCheck size={15} />}>
          <SystemFact label="Identificador (slug)">
            <SystemIdentifier value={apiKey.slug} label="Copiar" />
          </SystemFact>
          <SystemFact label="ID">
            <SystemIdentifier value={apiKey.id} label="Copiar" />
          </SystemFact>
          <SystemFact label="Vence">{apiKey.expires_at ? formatDateTime(apiKey.expires_at) : 'No vence'}</SystemFact>
        </SystemFactCard>

        <SystemFactCard
          title="Seguridad"
          icon={<Globe size={15} />}
          action={
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={onDomains}>
              Gestionar dominios
            </Button>
          }
        >
          <SystemFact label="Entidad">
            {tenantHref ? (
              <Link href={tenantHref} className="rounded-sm text-brand underline-offset-2 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
                {tenantName || apiKey.tenant_id}
              </Link>
            ) : (
              tenantName || apiKey.tenant_id || <span className="text-muted-foreground">Ninguna (Zitadel global)</span>
            )}
          </SystemFact>
          <SystemFact label="Firmante">
            <Badge variant={apiKey.require_signer ? 'default' : 'outline'}>{apiKey.require_signer ? 'Exige usuario de Zitadel' : 'Opcional'}</Badge>
          </SystemFact>
          <SystemFact label="Dominios de los .pfx">
            <div className="space-y-1.5">
              <Badge variant={apiKey.check_domains ? 'secondary' : 'outline'}>{apiKey.check_domains ? 'Solo dominios permitidos' : 'No se validan'}</Badge>
              {apiKey.domains.length > 0 ? (
                <p className="flex flex-wrap gap-1">
                  {apiKey.domains.map((d) => (
                    <code key={d.domain} className="rounded border bg-surface px-1.5 py-0.5 font-mono text-[11px]">
                      {d.domain}
                    </code>
                  ))}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">Sin dominios propios.</p>
              )}
            </div>
          </SystemFact>
        </SystemFactCard>

        <SystemFactCard title="Actividad" icon={<Activity size={15} />}>
          <SystemFact label="Creada">{formatDateTime(apiKey.created_at)}</SystemFact>
          <SystemFact label="Último uso">{apiKey.last_used_at ? formatDateTime(apiKey.last_used_at) : 'Nunca'}</SystemFact>
        </SystemFactCard>
      </div>
    </div>
  );
};
