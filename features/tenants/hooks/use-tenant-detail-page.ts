'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useBreadcrumbTitle } from '@/components/layout/breadcrumb-context';
import { useHashTab } from '@/hooks/use-hash-tab';
import { useGetTenantCertificates } from '@/features/certificates/hooks/use-get-tenant-certificates';
import { useGetKeys } from '@/features/systems/hooks/use-get-keys';
import { testsVersion } from '../lib/tenant-tests';
import { institutionLogo } from '../lib/institution-logo';
import { SLUG_PLACEHOLDER } from '@/features/systems/lib/slug';
import { sortSgdKeys, usableSgdKeys } from '../lib/sgd-keys';
import { findTenant, tenantPath } from '../lib/tenant-slug';
import { parseTenantTab } from '../lib/tenant-tabs';
import type { SgdReport, UseTenantDetailPageResult } from '../types';
import { useGetTenantLogos } from './use-get-tenant-logos';
import { useGetDocumentTypes } from './use-get-document-types';
import { useGetTenantSamples } from './use-get-tenant-samples';
import { useGetTenantSgdStatus } from './use-get-tenant-sgd-status';
import { useGetTenantUsers } from './use-get-tenant-users';
import { useGetTenants } from './use-get-tenants';
import { useTenantSlug } from './use-tenant-slug';

// Stable empty list while nothing is loaded or the API has no sync (404)
const NO_REPORTS: SgdReport[] = [];

// /tenant/<slug>: the entity (from the list), its SGD credentials, SGD templates, samples and logos, the tabs and the edit dialog
export const useTenantDetailPage = (): UseTenantDetailPageResult => {
  const slug = useTenantSlug();
  const router = useRouter();
  const tenantsQuery = useGetTenants();
  const keysQuery = useGetKeys();
  const { tab, setTab } = useHashTab(parseTenantTab);
  const [editing, setEditing] = useState(false);

  const tenant = findTenant(tenantsQuery.data?.tenants ?? [], slug);
  const samples = useGetTenantSamples(tenant?.id ?? null);
  const documentTypes = useGetDocumentTypes(tenant?.id ?? null);
  const logos = useGetTenantLogos(tenant?.id ?? null);
  const certificates = useGetTenantCertificates(tenant?.id ?? null);
  const users = useGetTenantUsers(tenant?.id ?? null);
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
  const { reload: reloadSamples } = samples;
  const { reload: reloadDocumentTypes } = documentTypes;
  const { reload: reloadLogos } = logos;
  const { reload: reloadCertificates } = certificates;
  const { reload: reloadUsers } = users;
  const { reload: reloadSgdStatus } = sgdStatus;
  const reloadAll = useCallback((): void => {
    reloadTenants();
    reloadKeys();
    reloadSamples();
    reloadDocumentTypes();
    reloadLogos();
    reloadCertificates();
    reloadUsers();
    reloadSgdStatus();
  }, [reloadTenants, reloadKeys, reloadSamples, reloadDocumentTypes, reloadLogos, reloadCertificates, reloadUsers, reloadSgdStatus]);

  const institution = logos.data ? institutionLogo(logos.data.logos) : null;
  const catalog = documentTypes.data?.types;
  const templateCount = catalog ? catalog.filter((t) => t.template).length : null;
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
    reloadTenants,
    tab,
    setTab,
    systems,
    systemsLoading: keysQuery.loading && !keysQuery.data,
    reloadSystems: reloadKeys,
    samples,
    documentTypes,
    testsVersion: testsVersion(catalog ?? [], samples.data?.samples ?? []),
    logos,
    institution,
    certificates,
    users,
    sgdReports: sgdStatus.data?.systems ?? NO_REPORTS,
    templateCount,
    testCertificateCount,
    tabCounts: {
      sgd: keysQuery.data ? String(usableSgdKeys(systems).length) : undefined,
      users: users.data ? String(users.data.total) : undefined,
      templates: catalog?.length ? `${templateCount}/${catalog.length}` : undefined,
      certificates: realCertificateCount === null ? undefined : String(realCertificateCount),
      'test-certificates': testCertificateCount === null ? undefined : String(testCertificateCount),
    },
    editing,
    setEditing,
  };
};
