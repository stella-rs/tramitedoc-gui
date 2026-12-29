'use client';

import { FileKey, FileText, FlaskConical, ImageIcon, KeyRound, LayoutDashboard, Loader2, ShieldCheck, Stamp, Users } from 'lucide-react';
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
import { TenantUsers } from './tenant-users';

const TAB_ICONS: Record<TenantTab, ReactNode> = {
  summary: <LayoutDashboard size={15} />,
  sgd: <KeyRound size={15} />,
  users: <Users size={15} />,
  logos: <ImageIcon size={15} />,
  templates: <FileText size={15} />,
  stamps: <Stamp size={15} />,
  certificates: <FileKey size={15} />,
  'test-certificates': <ShieldCheck size={15} />,
  tests: <FlaskConical size={15} />,
};

// /tenant/<slug>: header with the entity's actions, then tabs (summary, SGD credential, SGD users, certificates, logos, templates, stamps, test certificates, tests)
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
              {page.tabCounts[value] && <span className="rounded-full bg-muted px-1.5 py-px text-[10px] font-semibold text-muted-foreground tabular-nums">{page.tabCounts[value]}</span>}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="summary">
          <TenantOverview tenant={tenant} systems={page.systems} systemsLoading={page.systemsLoading} templateCount={page.templateCount} testCertificateCount={page.testCertificateCount} institution={page.institution} sgdReports={page.sgdReports} onTab={page.setTab} />
        </TabsContent>
        <TabsContent value="sgd">
          <TenantSgd tenant={tenant} keys={page.systems} loading={page.systemsLoading} onChanged={page.reloadSystems} reports={page.sgdReports} />
        </TabsContent>
        <TabsContent value="users">
          <TenantUsers users={page.users} certificates={page.certificates} />
        </TabsContent>
        <TabsContent value="logos">
          <TenantLogos tenant={tenant} logos={page.logos} onTenantChanged={page.reloadTenants} />
        </TabsContent>
        <TabsContent value="templates">
          <TenantTemplates tenant={tenant} types={page.documentTypes} samples={page.samples} systems={page.systems} />
        </TabsContent>
        <TabsContent value="stamps">
          <TenantStamps tenant={tenant} types={page.documentTypes} logos={page.logos} onTenantChanged={page.reloadTenants} />
        </TabsContent>
        <TabsContent value="certificates">
          <TenantCertificatesPanel tenant={tenant} query={page.certificates} />
        </TabsContent>
        <TabsContent value="test-certificates">
          <TestCertificatesPanel tenant={tenant} query={page.certificates} users={page.users} />
        </TabsContent>
        <TabsContent value="tests">
          <TenantTests version={page.testsVersion} tenant={tenant} systems={page.systems} onCreateSgd={(): void => page.setTab('sgd')} />
        </TabsContent>
      </Tabs>

      <TenantDialog open={page.editing} tenant={tenant} onClose={(): void => page.setEditing(false)} onSaved={page.reloadAll} />
    </div>
  );
};
