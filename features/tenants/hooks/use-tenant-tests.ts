'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { STAMP_STYLE_LABELS } from '@/features/profiles/lib/stamp-style';
import { useGetLogos } from '@/features/systems/hooks/use-get-logos';
import { useGetTestTemplates } from '@/features/systems/hooks/use-get-test-templates';
import { useTestSign } from '@/features/systems/hooks/use-test-sign';
import { caseKey, profilesForSystem, resultPreview, resultRow, signedFilename, summarize } from '@/features/systems/lib/test-runs';
import { certificateOptions, testSignBody, validCertificateChoice } from '@/features/systems/lib/test-sign-body';
import type { ApiKey, CertificateChoice, PreviewDoc, ResultRow, RunState, SystemProfile } from '@/features/systems/types';
import { saveFile } from '@/lib/save-file';
import { guideLabel } from '../lib/sample-guide';
import { usableSgdKeys } from '../lib/sgd-keys';
import { tenantTestPlan } from '../lib/tenant-tests';
import type { Tenant, TenantTestRow, UseTenantTestsResult } from '../types';

// Pruebas tab of an entity: signs every sample (with its guide) and optionally the SGD templates, as its SGD credential
export const useTenantTests = (tenant: Tenant, systems: ApiKey[], allProfiles: SystemProfile[], typeNames: Map<string, string> = new Map()): UseTenantTestsResult => {
  const templatesQuery = useGetTestTemplates(tenant.id);
  const { testSign } = useTestSign();
  const [pickedSystem, setSystemId] = useState<string | null>(null);
  const [choice, setChoice] = useState<CertificateChoice | null>(null);
  const [includeBuiltin, setIncludeBuiltin] = useState(false);
  const [runs, setRuns] = useState<Record<string, RunState>>({});
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [preview, setPreview] = useState<PreviewDoc | null>(null);
  const cancelRef = useRef(false);

  // Only credentials that can sign; the one in use (newest) by default
  const systemOptions = useMemo(() => usableSgdKeys(systems), [systems]);
  const systemId = pickedSystem && systemOptions.some((k) => k.id === pickedSystem) ? pickedSystem : (systemOptions[0]?.id ?? '');
  const logosQuery = useGetLogos(systemId || null);
  const logos = useMemo(() => (logosQuery.data ? { own: logosQuery.data.logos, inherited: logosQuery.data.tenant_logos ?? [] } : null), [logosQuery.data]);

  const templates = useMemo(() => templatesQuery.data?.templates ?? [], [templatesQuery.data]);
  const tenantCerts = useMemo(() => templatesQuery.data?.tenant_certificates ?? [], [templatesQuery.data]);
  const certificateChoice = validCertificateChoice(choice, tenantCerts);
  const profiles = useMemo(() => profilesForSystem(allProfiles, systemId), [allProfiles, systemId]);
  const planned = useMemo(() => tenantTestPlan(templates, includeBuiltin, profiles), [templates, includeBuiltin, profiles]);
  const busy = progress !== null;

  const profileName = useCallback((id: string | null): string | undefined => allProfiles.find((p) => p.id === id)?.name, [allProfiles]);
  const nameOf = (t: { id: string; name: string; source?: string }): string => (t.source === 'tenant' ? (typeNames.get(t.id) ?? t.name) : t.name);
  const plan: TenantTestRow[] = planned.map(({ template, testCase }) => ({
    template,
    name: nameOf(template),
    guideLabel: template.source === 'tenant' ? guideLabel({ profile_id: template.profile_id ?? null, stamp_style: template.stamp_style ?? null }, allProfiles, systems) : testCase.profileId ? `Perfil: ${profileName(testCase.profileId) ?? testCase.profileId}` : `Sello: ${STAMP_STYLE_LABELS.firma}`,
  }));

  const run = async (): Promise<void> => {
    if (!systemId || planned.length === 0) return;
    cancelRef.current = false;
    setRuns({});
    setProgress({ done: 0, total: planned.length });
    for (const [i, { testCase }] of planned.entries()) {
      if (cancelRef.current) break;
      const key = caseKey(testCase);
      setRuns((r) => ({ ...r, [key]: { status: 'running' } }));
      const state = await testSign(systemId, testSignBody(testCase, certificateChoice));
      setRuns((r) => ({ ...r, [key]: state }));
      setProgress({ done: i + 1, total: planned.length });
    }
    setProgress(null);
  };

  const results: ResultRow[] = planned.filter(({ testCase }) => !!runs[caseKey(testCase)]).map(({ template, testCase }) => resultRow(testCase, runs[caseKey(testCase)], { templateName: nameOf(template), profile: allProfiles.find((p) => p.id === testCase.profileId), logos }));

  return {
    systemOptions,
    systemId,
    setSystemId,
    certificateOptions: certificateOptions(tenantCerts),
    certificateChoice,
    setCertificateChoice: setChoice,
    includeBuiltin,
    setIncludeBuiltin,
    plan,
    loading: templatesQuery.loading && !templatesQuery.data,
    error: templatesQuery.error,
    results,
    summary: summarize(results.map((r) => r.state)),
    progress,
    busy,
    canRun: !busy && !!systemId && planned.length > 0,
    run: (): void => void run(),
    stop: (): void => {
      cancelRef.current = true;
    },
    clearResults: (): void => setRuns({}),
    preview,
    previewResult: (row: ResultRow): void => {
      const doc = resultPreview(row);
      if (doc) setPreview(doc);
    },
    closePreview: (): void => setPreview(null),
    downloadResult: (row: ResultRow): void => {
      if (row.state.status === 'done' && row.state.pdf) void saveFile(row.state.pdf, signedFilename(row));
    },
  };
};
