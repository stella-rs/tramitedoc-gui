'use client';

import { FileKey, FileText, FlaskConical, ImageIcon, KeyRound, LayoutDashboard, Loader2, ShieldCheck, Stamp } from 'lucide-react';
import type { JSX, ReactNode } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TenantCertificatesPanel } from '@/features/certificates/components/tenant-certificates-panel';
import { TestCertificatesPanel } from '@/features/certificates/components/test-certificates-panel';
import { useTenantDetailPage } from '../hooks/use-tenant-detail-page';
import { TENANT_TABS } from '../lib/tenant-tabs';
import type { TenantTab } from '../types';
import { TenantDialog } from './tenant-dialog';
import { TenantHeader } from './tenant-header';
import { TenantLogos } from './tenant-logos';
import { TenantNotFound } from './tenant-not-found';
import { TenantOverview } from './tenant-overview';
import { TenantTemplates } from './tenant-templates';
import { TenantSgd } from './tenant-sgd';
import { TenantStamps } from './tenant-stamps';
import { TenantTests } from './tenant-tests';

const TAB_ICONS: Record<TenantTab, ReactNode> = {
  resumen: <LayoutDashboard size={15} />,
  sgd: <KeyRound size={15} />,
  logos: <ImageIcon size={15} />,
  plantillas: <FileText size={15} />,
  sellos: <Stamp size={15} />,
  certificados: <FileKey size={15} />,
  'certificados-prueba': <ShieldCheck size={15} />,
  pruebas: <FlaskConical size={15} />,
};

// /tenant/<slug>: header with the entity's actions, then tabs (summary, SGD credential, certificates, logos, templates, stamps, test certificates, tests)
export const TenantDetailPage = (): JSX.Element => {
  const page = useTenantDetailPage();
  const tenant = page.tenant;

  if (page.notFound) return <TenantNotFound slug={page.slug} />;
  if (!tenant) {
    return page.error ? (
      <ApiErrorAlert error={page.error} />
    ) : (
      <div className="flex justify-center py-16">
        <Loader2 size={20} className="animate-spin text-brand" />
      </div>
    );
  }
  const profiles = page.profiles.data?.profiles ?? [];

  return (
    <div className="space-y-6">
      <TenantHeader tenant={tenant} loading={page.loading} onReload={page.reloadAll} onEdit={(): void => page.setEditing(true)} />
      <ApiErrorAlert error={page.error} />

      <Tabs value={page.tab} onValueChange={(v): void => page.setTab(v as TenantTab)} className="space-y-6">
        <TabsList aria-label="Secciones de la entidad">
          {TENANT_TABS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {TAB_ICONS[value]}
              {label}
              {page.tabCounts[value] && <span className="rounded-full bg-secondary px-1.5 py-px text-[10px] font-semibold text-secondary-foreground tabular-nums">{page.tabCounts[value]}</span>}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="resumen">
          <TenantOverview tenant={tenant} systems={page.systems} systemsLoading={page.systemsLoading} sampleCount={page.sampleCount} testCertificateCount={page.testCertificateCount} logoCount={page.logoCount} sgdReports={page.sgdReports} onTab={page.setTab} />
        </TabsContent>
        <TabsContent value="sgd">
          <TenantSgd tenant={tenant} keys={page.systems} loading={page.systemsLoading} onChanged={page.reloadSystems} reports={page.sgdReports} />
        </TabsContent>
        <TabsContent value="logos">
          <TenantLogos tenant={tenant} logos={page.logos} />
        </TabsContent>
        <TabsContent value="plantillas">
          <TenantTemplates tenant={tenant} types={page.documentTypes} samples={page.samples} profiles={profiles} systems={page.systems} />
        </TabsContent>
        <TabsContent value="sellos">
          <TenantStamps tenant={tenant} types={page.documentTypes} />
        </TabsContent>
        <TabsContent value="certificados">
          <TenantCertificatesPanel tenant={tenant} query={page.certificates} />
        </TabsContent>
        <TabsContent value="certificados-prueba">
          <TestCertificatesPanel tenant={tenant} query={page.certificates} />
        </TabsContent>
        <TabsContent value="pruebas">
          <TenantTests tenant={tenant} systems={page.systems} profiles={profiles} onCreateSgd={(): void => page.setTab('sgd')} typeNames={page.sampleTypeNames} />
        </TabsContent>
      </Tabs>

      <TenantDialog open={page.editing} tenant={tenant} onClose={(): void => page.setEditing(false)} onSaved={page.reloadAll} />
    </div>
  );
};
