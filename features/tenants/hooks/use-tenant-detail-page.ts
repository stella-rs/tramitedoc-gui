'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useBreadcrumbTitle } from '@/components/layout/breadcrumb-context';
import { useHashTab } from '@/hooks/use-hash-tab';
import { useGetTenantCertificates } from '@/features/certificates/hooks/use-get-tenant-certificates';
import { useGetKeys } from '@/features/systems/hooks/use-get-keys';
import { useGetProfiles } from '@/features/systems/hooks/use-get-profiles';
import { countLogos, LOGO_KINDS } from '@/features/systems/lib/logos';
import { SLUG_PLACEHOLDER } from '@/features/systems/lib/slug';
import { sortSgdKeys, usableSgdKeys } from '../lib/sgd-keys';
import { findTenant, tenantPath } from '../lib/tenant-slug';
import { parseTenantTab } from '../lib/tenant-tabs';
import type { UseTenantDetailPageResult } from '../types';
import { useGetTenantLogos } from './use-get-tenant-logos';
import { useGetTenantSamples } from './use-get-tenant-samples';
import { useGetTenants } from './use-get-tenants';
import { useTenantSlug } from './use-tenant-slug';

// /tenant/<slug>: the entity (from the list), its SGD credentials, profiles, samples and logos, the tabs and the edit dialog
export const useTenantDetailPage = (): UseTenantDetailPageResult => {
  const slug = useTenantSlug();
  const router = useRouter();
  const tenantsQuery = useGetTenants();
  const keysQuery = useGetKeys();
  const profiles = useGetProfiles();
  const { tab, setTab } = useHashTab(parseTenantTab);
  const [editing, setEditing] = useState(false);

  const tenant = findTenant(tenantsQuery.data?.tenants ?? [], slug);
  const samples = useGetTenantSamples(tenant?.id ?? null);
  const logos = useGetTenantLogos(tenant?.id ?? null);
  const certificates = useGetTenantCertificates(tenant?.id ?? null);
  useBreadcrumbTitle(tenant?.name ?? null);

  // The URL is always the slug: an old link with the UUID moves to /tenant/<slug>
  const canonical = tenant ? tenantPath(tenant) : null;
  useEffect(() => {
    if (canonical && tenant && tenant.slug !== slug) router.replace(canonical);
  }, [canonical, tenant, slug, router]);

  // The entity's SGD credentials: the keys with its tenant_id
  const systems = useMemo(() => (tenant ? sortSgdKeys((keysQuery.data?.keys ?? []).filter((k) => k.tenant_id === tenant.id)) : []), [keysQuery.data, tenant]);

  const { reload: reloadTenants } = tenantsQuery;
  const { reload: reloadKeys } = keysQuery;
  const { reload: reloadProfiles } = profiles;
  const { reload: reloadSamples } = samples;
  const { reload: reloadLogos } = logos;
  const { reload: reloadCertificates } = certificates;
  const reloadAll = useCallback((): void => {
    reloadTenants();
    reloadKeys();
    reloadProfiles();
    reloadSamples();
    reloadLogos();
    reloadCertificates();
  }, [reloadTenants, reloadKeys, reloadProfiles, reloadSamples, reloadLogos, reloadCertificates]);

  const logoCount = logos.data ? countLogos(logos.data.logos) : null;
  const sampleCount = samples.data ? samples.data.total : null;
  const testCertificateCount = certificates.data ? certificates.data.certificates.filter((c) => c.is_test).length : null;
  const error = tenantsQuery.error?.status === 404 ? 'Esta versión de tramitedoc-api no tiene entidades: actualízala.' : tenantsQuery.error;

  return {
    slug,
    tenant,
    loading: tenantsQuery.loading,
    error,
    notFound: !slug || slug === SLUG_PLACEHOLDER || (!!tenantsQuery.data && !tenant),
    reloadAll,
    tab,
    setTab,
    systems,
    systemsLoading: keysQuery.loading && !keysQuery.data,
    reloadSystems: reloadKeys,
    profiles,
    samples,
    logos,
    logoCount,
    certificates,
    sampleCount,
    testCertificateCount,
    tabCounts: {
      sgd: keysQuery.data ? String(usableSgdKeys(systems).length) : undefined,
      logos: logoCount === null ? undefined : `${logoCount}/${LOGO_KINDS.length}`,
      plantillas: sampleCount === null ? undefined : String(sampleCount),
      certificados: testCertificateCount === null ? undefined : String(testCertificateCount),
    },
    editing,
    setEditing,
  };
};
