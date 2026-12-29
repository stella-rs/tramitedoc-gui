'use client';

import { useMemo, useRef, useState } from 'react';
import type { HeldKey } from '@/features/certificates/types';
import { STAMP_STYLE_LABELS } from '@/features/profiles/lib/stamp-style';
import { useGetLogos } from '@/features/systems/hooks/use-get-logos';
import { useGetTestTemplates } from '@/features/systems/hooks/use-get-test-templates';
import { useTestSign } from '@/features/systems/hooks/use-test-sign';
import { caseKey, resultPreview, resultRow, signedFilename, summarize, withRun } from '@/features/systems/lib/test-runs';
import { certificateOptions, testSignBody, validCertificateChoice } from '@/features/systems/lib/test-sign-body';
import type { ApiKey, CertificateChoice, PreviewDoc, ResultRow, RunState } from '@/features/systems/types';
import { saveFile } from '@/lib/save-file';
import { usableSgdKeys } from '../lib/sgd-keys';
import { tenantTestPlan } from '../lib/tenant-tests';
import type { Tenant, TenantTestRow, UseTenantTestsResult } from '../types';

// Pruebas tab of an entity: signs every template of the entity (with its stamp) and optionally the SGD templates, as its SGD credential
export const useTenantTests = (tenant: Tenant, systems: ApiKey[], version: string): UseTenantTestsResult => {
  const templatesQuery = useGetTestTemplates(tenant.id, version);
  const { testSign, keyDialog } = useTestSign();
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
  const planned = useMemo(() => tenantTestPlan(templates, includeBuiltin), [templates, includeBuiltin]);
  const busy = progress !== null;

  const plan: TenantTestRow[] = planned.map(({ template, testCase }) => ({
    template,
    name: template.name,
    stampLabel: STAMP_STYLE_LABELS[testCase.stampStyle],
  }));

  const run = async (): Promise<void> => {
    if (!systemId || planned.length === 0) return;
    cancelRef.current = false;
    const held: HeldKey = {};
    setRuns({});
    setProgress({ done: 0, total: planned.length });
    for (const [i, { testCase }] of planned.entries()) {
      if (cancelRef.current) break;
      const key = caseKey(testCase);
      setRuns((r) => ({ ...r, [key]: { status: 'running' } }));
      const state = await testSign(systemId, testSignBody(testCase, certificateChoice), held);
      setRuns((r) => withRun(r, key, state));
      if (!state) break;
      setProgress({ done: i + 1, total: planned.length });
    }
    setProgress(null);
  };

  const results: ResultRow[] = planned.filter(({ testCase }) => !!runs[caseKey(testCase)]).map(({ template, testCase }) => resultRow(testCase, runs[caseKey(testCase)], { templateName: template.name, logos }));

  return {
    keyDialog,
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
