'use client';

import { ChevronRight, FileText, FlaskConical, ImageIcon, KeyRound, ShieldCheck, Users } from 'lucide-react';
import Link from 'next/link';
import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { KeyStatusBadge } from '@/features/systems/components/key-status-badge';
import { SystemFact } from '@/features/systems/components/system-fact';
import { SystemFactCard } from '@/features/systems/components/system-fact-card';
import { SystemIdentifier } from '@/features/systems/components/system-identifier';
import { SystemStatTile } from '@/features/systems/components/system-stat-tile';
import { LOGO_KINDS, logoCountHint } from '@/features/systems/lib/logos';
import { systemPath } from '@/features/systems/lib/slug';
import { formatDateTime } from '@/lib/format';
import type { TenantOverviewProps } from '../types';

// Resumen tab: the entity's Zitadel, its systems and shortcuts to its logos, samples and test certificates
export const TenantOverview = ({ tenant, systems, systemsLoading, sampleCount, testCertificateCount, logoCount, onTab }: TenantOverviewProps): JSX.Element => (
  <div className="space-y-6">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <SystemStatTile label="Logos" icon={<ImageIcon size={18} />} value={logoCount === null ? '—' : `${logoCount} de ${LOGO_KINDS.length}`} hint={logoCountHint(logoCount)} onClick={(): void => onTab('logos')} />
      <SystemStatTile label="Plantillas de prueba" icon={<FileText size={18} />} value={sampleCount ?? '—'} hint="PDF generados por su SGD" onClick={(): void => onTab('plantillas')} />
      <SystemStatTile label="Certificados de prueba" icon={<ShieldCheck size={18} />} value={testCertificateCount ?? '—'} hint={testCertificateCount ? 'Solo para pruebas' : 'Se usa el interno'} onClick={(): void => onTab('certificados')} />
      <SystemStatTile label="Pruebas de firma" icon={<FlaskConical size={18} />} value="Probar firma" hint={systemsLoading ? 'Con uno de sus sistemas' : `Con uno de sus ${systems.filter((k) => k.is_active).length} sistema(s) activo(s)`} onClick={(): void => onTab('pruebas')} />
    </div>

    <div className="grid gap-4 lg:grid-cols-2">
      <SystemFactCard title="Zitadel de la entidad" icon={<Users size={15} />}>
        <SystemFact label="Issuer">
          <SystemIdentifier value={tenant.issuer} label="Copiar" />
        </SystemFact>
        <SystemFact label="Audiencias">
          {tenant.audiences.length ? (
            <p className="flex flex-wrap gap-1">
              {tenant.audiences.map((a) => (
                <code key={a} className="rounded border bg-surface px-1.5 py-0.5 font-mono text-[11px]">
                  {a}
                </code>
              ))}
            </p>
          ) : (
            <span className="text-muted-foreground">Ninguna</span>
          )}
        </SystemFact>
        <SystemFact label="Metadato del DNI">
          <code className="font-mono text-xs">{tenant.dni_claim}</code>
        </SystemFact>
        <SystemFact label="Estado">
          <Badge variant={tenant.is_active ? 'success' : 'outline'}>{tenant.is_active ? 'Activa' : 'Desactivada: sus sistemas no firman con usuario'}</Badge>
        </SystemFact>
        <SystemFact label="Actualizada">{formatDateTime(tenant.updated_at)}</SystemFact>
      </SystemFactCard>

      <SystemFactCard title={systemsLoading ? 'Sistemas de la entidad' : `Sistemas de la entidad (${systems.length})`} icon={<KeyRound size={15} />}>
        {systemsLoading ? (
          <p className="text-xs text-muted-foreground">Cargando…</p>
        ) : systems.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Aún no tiene sistemas. Crea la key de su SGD en{' '}
            <Link href="/system" className="text-brand hover:underline">
              Sistemas
            </Link>{' '}
            con esta entidad.
          </p>
        ) : (
          <ul className="-mx-2 divide-y">
            {systems.map((k) => {
              const href = systemPath(k);
              const body = (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{k.name}</span>
                    <span className="block font-mono text-[11px] text-muted-foreground">{k.slug || 'sin slug'}</span>
                  </span>
                  <KeyStatusBadge apiKey={k} />
                  {href && <ChevronRight size={14} aria-hidden className="shrink-0 text-muted-foreground" />}
                </>
              );
              return (
                <li key={k.id}>
                  {href ? (
                    <Link href={href} className="flex items-center gap-3 rounded-md px-2 py-2 outline-none hover:bg-surface focus-visible:ring-3 focus-visible:ring-ring/50">
                      {body}
                    </Link>
                  ) : (
                    <span className="flex items-center gap-3 px-2 py-2">{body}</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </SystemFactCard>
    </div>
  </div>
);
