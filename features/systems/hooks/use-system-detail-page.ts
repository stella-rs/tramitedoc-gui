'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useBreadcrumbTitle } from '@/components/layout/breadcrumb-context';
import { countLogos, LOGO_KINDS } from '../lib/logos';
import { systemPath } from '../lib/slug';
import type { UseSystemDetailPageResult } from '../types';
import { useTenantOptions } from '@/features/tenants/hooks/use-tenant-options';
import { useGetKey } from './use-get-key';
import { useGetLogos } from './use-get-logos';
import { useRevokeKey } from './use-revoke-key';
import { useSystemSlug } from './use-system-slug';
import { useSystemTab } from './use-system-tab';

// /system/<slug>: the key, its breadcrumb name, the canonical URL, the tabs and their shared data, and the dialogs
export const useSystemDetailPage = (): UseSystemDetailPageResult => {
  const slug = useSystemSlug();
  const router = useRouter();
  const query = useGetKey(slug || null);
  const { tenants, nameOf } = useTenantOptions();
  const { tab, setTab } = useSystemTab();
  const { revokeKey } = useRevokeKey();
  const [editing, setEditing] = useState(false);
  const [domainsOpen, setDomainsOpen] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const apiKey = query.data ?? undefined;
  const { reload } = query;
  // Logos feed the Logos tab, the summary and the tests
  const logos = useGetLogos(apiKey?.id ?? null);
  useBreadcrumbTitle(apiKey?.name ?? null);

  // The URL is always the slug: an old link with the UUID moves to /system/<slug>
  const canonical = apiKey ? systemPath(apiKey) : null;
  useEffect(() => {
    if (canonical && apiKey && apiKey.slug !== slug) router.replace(canonical);
  }, [canonical, apiKey, slug, router]);

  const closeDomains = useCallback((): void => {
    setDomainsOpen(false);
    reload();
  }, [reload]);
  const openDomains = useCallback((): void => setDomainsOpen(true), []);

  const confirmRevoke = useCallback(async (): Promise<string | null> => {
    const failure = apiKey ? await revokeKey(apiKey.id) : null;
    reload();
    return failure;
  }, [apiKey, revokeKey, reload]);

  const reloadLogos = logos.reload;
  const reloadAll = useCallback((): void => {
    reload();
    reloadLogos();
  }, [reload, reloadLogos]);

  // Kinds with a logo when signing: the system's own or its entity's
  const logoCount = logos.data ? countLogos([...logos.data.logos, ...(logos.data.tenant_logos ?? [])]) : null;

  return {
    slug,
    apiKey,
    tenantName: nameOf(apiKey?.tenant_id),
    tenant: tenants.find((t) => t.id === apiKey?.tenant_id),
    loading: query.loading,
    error: query.error,
    notFound: !slug || query.error?.status === 404 || query.error?.status === 422,
    outdated: !!apiKey && !canonical,
    reload,
    reloadAll,
    editing,
    setEditing,
    domainsOpen,
    openDomains,
    closeDomains,
    revoking,
    setRevoking,
    confirmRevoke,
    tab,
    setTab,
    logos,
    logoCount,
    tabCounts: {
      logos: logoCount === null ? undefined : `${logoCount}/${LOGO_KINDS.length}`,
    },
  };
};
