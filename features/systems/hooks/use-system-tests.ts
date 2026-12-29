'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import type { ActionQueryState } from '@/hooks/types';
import type { HeldKey } from '@/features/certificates/types';
import { STAMP_STYLES } from '@/features/profiles/lib/stamp-style';
import type { StampStyle } from '@/features/profiles/types';
import { saveFile } from '@/lib/save-file';
import { buildCases, caseKey, resultPreview, resultRow, signedFilename, summarize, withRun } from '../lib/test-runs';
import { certificateOptions, isTenantTemplate, testSignBody, validCertificateChoice } from '../lib/test-sign-body';
import type { ApiKey, CertificateChoice, PreviewDoc, ResultRow, RunState, SystemLogoList, TemplateRow, TestCase, TestTemplate, UseSystemTestsResult } from '../types';
import { useGetTestTemplatePdfs } from './use-get-test-template-pdfs';
import { useGetTestTemplates } from './use-get-test-templates';
import { useTestSign } from './use-test-sign';

// Signing tests of one system: templates (bundled + its entity's samples) × selected stamp styles, run one by one
export const useSystemTests = (apiKey: ApiKey, logosQuery: ActionQueryState<SystemLogoList | null>): UseSystemTestsResult => {
  const tenantRef = apiKey.tenant_id ?? null;
  const templatesQuery = useGetTestTemplates(tenantRef);
  const { testSign, keyDialog } = useTestSign();
  const [selected, setSelected] = useState<StampStyle[]>(['firma']);
  const [runs, setRuns] = useState<Record<string, RunState>>({});
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [preview, setPreview] = useState<PreviewDoc | null>(null);
  const [choice, setChoice] = useState<CertificateChoice | null>(null);
  const cancelRef = useRef(false);

  const templates = useMemo(() => templatesQuery.data?.templates ?? [], [templatesQuery.data]);
  const tenantCerts = useMemo(() => templatesQuery.data?.tenant_certificates ?? [], [templatesQuery.data]);
  const certificateChoice = validCertificateChoice(choice, tenantCerts);
  const pdfs = useGetTestTemplatePdfs(templates, tenantRef);
  const logos = useMemo(() => (logosQuery.data ? { own: logosQuery.data.logos, inherited: logosQuery.data.tenant_logos ?? [] } : null), [logosQuery.data]);
  const sourceOf = useCallback((id: string): TestTemplate['source'] => templates.find((t) => t.id === id)?.source, [templates]);
  const templateName = useCallback((id: string): string => templates.find((t) => t.id === id)?.name ?? id, [templates]);
  const busy = progress !== null;
  const revoked = !apiKey.is_active;

  const toggleStyle = useCallback((style: StampStyle): void => setSelected((cur) => STAMP_STYLES.filter((s) => (s === style ? !cur.includes(s) : cur.includes(s)))), []);

  // false = the user cancelled when asked for the certificate's key
  const runCase = async (c: TestCase, held: HeldKey): Promise<boolean> => {
    const key = caseKey(c);
    setRuns((r) => ({ ...r, [key]: { status: 'running' } }));
    const state = await testSign(apiKey.id, testSignBody({ ...c, source: sourceOf(c.template) }, certificateChoice), held);
    setRuns((r) => withRun(r, key, state));
    return !!state;
  };

  const runTemplates = async (templateIds: string[]): Promise<void> => {
    const cases = buildCases(templateIds, selected);
    if (cases.length === 0) return;
    cancelRef.current = false;
    const held: HeldKey = {};
    setProgress({ done: 0, total: cases.length });
    for (const [i, c] of cases.entries()) {
      if (cancelRef.current) break;
      if (!(await runCase(c, held))) break;
      setProgress({ done: i + 1, total: cases.length });
    }
    setProgress(null);
  };

  const templateRows: TemplateRow[] = templates.map((t) => ({
    template: t,
    pdf: pdfs[t.id],
    summary: summarize(
      buildCases([t.id], selected)
        .map((c) => runs[caseKey(c)])
        .filter((s): s is RunState => !!s),
    ),
  }));

  // Results in matrix order (templates × every style), only for cases that ran
  const results: ResultRow[] = buildCases(
    templates.map((t) => t.id),
    STAMP_STYLES,
  )
    .filter((c) => !!runs[caseKey(c)])
    .map((c) => resultRow({ ...c, source: sourceOf(c.template) }, runs[caseKey(c)], { templateName: templateName(c.template), logos }));

  const previewTemplate = (t: TestTemplate): void => {
    const pdf = pdfs[t.id];
    if (pdf?.status === 'ready') setPreview({ title: t.name, description: t.description, filename: isTenantTemplate(t) ? `${t.name}.pdf` : `${t.id}.pdf`, bytes: pdf.bytes, damaged: t.expect === 'rejected' });
  };

  const previewResult = (row: ResultRow): void => {
    const doc = resultPreview(row);
    if (doc) setPreview(doc);
  };

  const downloadResult = (row: ResultRow): void => {
    if (row.state.status === 'done' && row.state.pdf) void saveFile(row.state.pdf, signedFilename(row));
  };

  const pdfError = Object.values(pdfs).find((p): p is Extract<typeof p, { status: 'failed' }> => p.status === 'failed');
  const templatesOutdated = templatesQuery.error?.status === 404;

  return {
    keyDialog,
    certificate: templatesQuery.data?.certificate,
    certificateOptions: certificateOptions(tenantCerts),
    certificateChoice,
    setCertificateChoice: setChoice,
    templatesLoading: templatesQuery.loading,
    templatesLoaded: !!templatesQuery.data,
    templatesOutdated,
    error: templatesOutdated ? null : templatesQuery.error,
    pdfError,
    stampStyles: selected,
    toggleStyle,
    templateRows,
    results,
    summary: summarize(results.map((r) => r.state)),
    progress,
    busy,
    revoked,
    canRun: !busy && !revoked && selected.length > 0,
    runAll: (): void => void runTemplates(templates.map((t) => t.id)),
    runTemplate: (templateId: string): void => void runTemplates([templateId]),
    stop: (): void => {
      cancelRef.current = true;
    },
    clearResults: (): void => setRuns({}),
    preview,
    previewTemplate,
    previewResult,
    closePreview: (): void => setPreview(null),
    downloadResult,
  };
};
