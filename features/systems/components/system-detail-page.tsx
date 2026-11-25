'use client';

import { FlaskConical, ImageIcon, LayoutDashboard, Loader2, Stamp } from 'lucide-react';
import type { JSX, ReactNode } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSystemDetailPage } from '../hooks/use-system-detail-page';
import { SYSTEM_TABS } from '../lib/system-tabs';
import type { SystemTab } from '../types';
import { KeyDomainsDialog } from './key-domains-dialog';
import { KeyEditDialog } from './key-edit-dialog';
import { OutdatedApiNotice } from './outdated-api-notice';
import { SystemHeader } from './system-header';
import { SystemLogos } from './system-logos';
import { SystemNotFound } from './system-not-found';
import { SystemOverview } from './system-overview';
import { SystemProfiles } from './system-profiles';
import { SystemTests } from './system-tests';
import { tenantPath } from '@/features/tenants/lib/tenant-slug';

const TAB_ICONS: Record<SystemTab, ReactNode> = {
  resumen: <LayoutDashboard size={15} />,
  logos: <ImageIcon size={15} />,
  pruebas: <FlaskConical size={15} />,
  perfiles: <Stamp size={15} />,
};

// /system/<slug>: header with the system's actions, then tabs (summary, logos, signing tests, profiles)
export const SystemDetailPage = (): JSX.Element => {
  const page = useSystemDetailPage();
  const key = page.apiKey;

  if (page.notFound) return <SystemNotFound slug={page.slug} />;
  if (!key) {
    return page.error ? (
      <ApiErrorAlert error={page.error} />
    ) : (
      <div className="flex justify-center py-16">
        <Loader2 size={20} className="animate-spin text-brand" />
      </div>
    );
  }
  if (page.outdated) return <OutdatedApiNotice />;

  return (
    <div className="space-y-6">
      <SystemHeader apiKey={key} loading={page.loading} onReload={page.reloadAll} onEdit={(): void => page.setEditing(true)} onDomains={page.openDomains} onRevoke={(): void => page.setRevoking(true)} />
      <ApiErrorAlert error={page.error} />

      <Tabs value={page.tab} onValueChange={(v): void => page.setTab(v as SystemTab)} className="space-y-6">
        <TabsList aria-label="Secciones del sistema">
          {SYSTEM_TABS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {TAB_ICONS[value]}
              {label}
              {page.tabCounts[value] && <span className="rounded-full bg-secondary px-1.5 py-px text-[10px] font-semibold text-secondary-foreground tabular-nums">{page.tabCounts[value]}</span>}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="resumen">
          <SystemOverview apiKey={key} tenantName={page.tenantName} tenantHref={page.tenant ? tenantPath(page.tenant) : null} logoCount={page.logoCount} profileRows={page.profileRows} onTab={page.setTab} onDomains={page.openDomains} />
        </TabsContent>
        <TabsContent value="logos">
          <SystemLogos apiKey={key} logos={page.logos} />
        </TabsContent>
        <TabsContent value="pruebas">
          <SystemTests apiKey={key} profiles={page.profiles} logos={page.logos} />
        </TabsContent>
        <TabsContent value="perfiles">
          <SystemProfiles apiKey={key} rows={page.profileRows} loading={page.profiles.loading} loaded={!!page.profiles.data} error={page.profiles.error} onCreated={page.profiles.reload} />
        </TabsContent>
      </Tabs>

      <KeyEditDialog apiKey={page.editing ? key : null} onClose={(): void => page.setEditing(false)} onSaved={page.reload} />
      <KeyDomainsDialog apiKey={page.domainsOpen ? key : null} onClose={page.closeDomains} />
      <ConfirmDialog
        open={page.revoking}
        onOpenChange={page.setRevoking}
        title="Revocar API key"
        destructive
        confirmLabel="Revocar"
        description={
          <p>
            «{key.name}» dejará de poder firmar de inmediato. <strong>No se puede deshacer</strong>: para volver a habilitarlo hay que crear una key nueva.
          </p>
        }
        onConfirm={page.confirmRevoke}
      />
    </div>
  );
};
