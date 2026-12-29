'use client';

import { FileText, FlaskConical, ImageIcon, ShieldCheck, Users } from 'lucide-react';
import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { SystemFact } from '@/features/systems/components/system-fact';
import { SystemFactCard } from '@/features/systems/components/system-fact-card';
import { SystemIdentifier } from '@/features/systems/components/system-identifier';
import { SystemStatTile } from '@/features/systems/components/system-stat-tile';
import { formatDateTime } from '@/lib/format';
import { institutionLogoSummary } from '../lib/institution-logo';
import type { TenantOverviewProps } from '../types';
import { SgdStatusCard } from './sgd-status-card';

// Resumen tab: the entity's Zitadel, its SGD credential and shortcuts to its logos, templates and test certificates
export const TenantOverview = ({ tenant, systems, systemsLoading, templateCount, testCertificateCount, institution, sgdReports, onTab }: TenantOverviewProps): JSX.Element => (
  <div className="space-y-6">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <SystemStatTile label="Logo" icon={<ImageIcon size={18} />} {...institutionLogoSummary(institution)} onClick={(): void => onTab('logos')} />
      <SystemStatTile label="Plantillas" icon={<FileText size={18} />} value={templateCount ?? '—'} hint="Plantillas .docx de sus tipos de documento" onClick={(): void => onTab('templates')} />
      <SystemStatTile label="Certificados de prueba" icon={<ShieldCheck size={18} />} value={testCertificateCount ?? '—'} hint={testCertificateCount ? 'Solo para pruebas' : 'Se usa el interno'} onClick={(): void => onTab('test-certificates')} />
      <SystemStatTile label="Pruebas de firma" icon={<FlaskConical size={18} />} value="Probar firma" hint="Con el SGD de la entidad" onClick={(): void => onTab('tests')} />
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
          <Badge variant={tenant.is_active ? 'success' : 'outline'}>{tenant.is_active ? 'Activa' : 'Desactivada: su SGD no firma con usuario'}</Badge>
        </SystemFact>
        <SystemFact label="Actualizada">{formatDateTime(tenant.updated_at)}</SystemFact>
      </SystemFactCard>

      <SgdStatusCard keys={systems} reports={sgdReports} loading={systemsLoading} onManage={(): void => onTab('sgd')} />
    </div>
  </div>
);
