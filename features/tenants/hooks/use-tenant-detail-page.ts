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
import type { SgdReport, UseTenantDetailPageResult } from '../types';
import { useGetTenantLogos } from './use-get-tenant-logos';
import { sampleTypeNames } from '../lib/document-templates';
import { useGetDocumentTypes } from './use-get-document-types';
import { useGetTenantSamples } from './use-get-tenant-samples';
import { useGetTenantSgdStatus } from './use-get-tenant-sgd-status';
import { useGetTenants } from './use-get-tenants';
import { useTenantSlug } from './use-tenant-slug';

// Stable empty list while nothing is loaded or the API has no sync (404)
const NO_REPORTS: SgdReport[] = [];

// /tenant/<slug>: the entity (from the list), its SGD credentials, profiles, SGD templates, samples and logos, the tabs and the edit dialog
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
  const documentTypes = useGetDocumentTypes(tenant?.id ?? null);
  const logos = useGetTenantLogos(tenant?.id ?? null);
  const certificates = useGetTenantCertificates(tenant?.id ?? null);
  const sgdStatus = useGetTenantSgdStatus(tenant?.id ?? null);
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
  const { reload: reloadDocumentTypes } = documentTypes;
  const { reload: reloadLogos } = logos;
  const { reload: reloadCertificates } = certificates;
  const { reload: reloadSgdStatus } = sgdStatus;
  const reloadAll = useCallback((): void => {
    reloadTenants();
    reloadKeys();
    reloadProfiles();
    reloadSamples();
    reloadDocumentTypes();
    reloadLogos();
    reloadCertificates();
    reloadSgdStatus();
  }, [reloadTenants, reloadKeys, reloadProfiles, reloadSamples, reloadDocumentTypes, reloadLogos, reloadCertificates, reloadSgdStatus]);

  const logoCount = logos.data ? countLogos(logos.data.logos) : null;
  const sampleCount = samples.data ? samples.data.total : null;
  const catalog = documentTypes.data?.types;
  const sampleTypeNamesMap = useMemo(() => sampleTypeNames(catalog ?? [], samples.data?.samples ?? []), [catalog, samples.data]);
  const testCertificateCount = certificates.data ? certificates.data.certificates.filter((c) => c.is_test).length : null;
  const realCertificateCount = certificates.data ? certificates.data.certificates.filter((c) => !c.is_test).length : null;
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
    documentTypes,
    sampleTypeNames: sampleTypeNamesMap,
    logos,
    logoCount,
    certificates,
    sgdReports: sgdStatus.data?.systems ?? NO_REPORTS,
    sampleCount,
    testCertificateCount,
    tabCounts: {
      sgd: keysQuery.data ? String(usableSgdKeys(systems).length) : undefined,
      logos: logoCount === null ? undefined : `${logoCount}/${LOGO_KINDS.length}`,
      plantillas: catalog?.length ? `${catalog.filter((t) => t.template).length}/${catalog.length}` : undefined,
      certificados: realCertificateCount === null ? undefined : String(realCertificateCount),
      'certificados-prueba': testCertificateCount === null ? undefined : String(testCertificateCount),
    },
    editing,
    setEditing,
  };
};
