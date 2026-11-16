'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import type { ActionQueryState } from '@/hooks/types';
import type { StampStyle } from '@/features/profiles/types';
import { saveFile } from '@/lib/save-file';
import { allSubjects, buildCases, caseKey, caseStampStyle, expectedRejection, failureReason, NO_PROFILE_LABEL, profilesForSystem, resultPreview, resultThumb, selectedSubjects, signedFilename, stampStyleLabel, summarize } from '../lib/test-runs';
import type { ApiKey, PreviewDoc, ProfileChip, ResultRow, RunState, SystemProfileList, TemplateRow, TestCase, TestTemplate, UseSystemTestsResult } from '../types';
import { useGetTestTemplatePdfs } from './use-get-test-template-pdfs';
import { useGetTestTemplates } from './use-get-test-templates';
import { useTestSign } from './use-test-sign';

// Signing tests of one system: bundled templates × selected profiles (or no profile with a stamp style), run one by one, with their results and previews
export const useSystemTests = (apiKey: ApiKey, profilesQuery: ActionQueryState<SystemProfileList>): UseSystemTestsResult => {
  const templatesQuery = useGetTestTemplates();
  const { testSign } = useTestSign();
  const [selected, setSelected] = useState<(string | null)[]>([null]);
  const [noProfileStyle, setNoProfileStyle] = useState<StampStyle>('firma');
  const [runs, setRuns] = useState<Record<string, RunState>>({});
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [preview, setPreview] = useState<PreviewDoc | null>(null);
  const cancelRef = useRef(false);

  const templates = useMemo(() => templatesQuery.data?.templates ?? [], [templatesQuery.data]);
  const pdfs = useGetTestTemplatePdfs(useMemo(() => templates.map((t) => t.id), [templates]));
  const profiles = useMemo(() => profilesForSystem(profilesQuery.data?.profiles ?? [], apiKey.id), [profilesQuery.data, apiKey.id]);
  const subjects = useMemo(() => selectedSubjects(selected, noProfileStyle), [selected, noProfileStyle]);
  const templateName = useCallback((id: string): string => templates.find((t) => t.id === id)?.name ?? id, [templates]);
  const busy = progress !== null;
  const revoked = !apiKey.is_active;

  const toggleProfile = useCallback((id: string | null): void => setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id])), []);

  const runCase = async (c: TestCase): Promise<void> => {
    const key = caseKey(c);
    setRuns((r) => ({ ...r, [key]: { status: 'running' } }));
    const state = await testSign(apiKey.id, { template: c.template, profile_id: c.profileId, ...(c.profileId === null && c.stampStyle ? { stamp_style: c.stampStyle } : {}) });
    setRuns((r) => ({ ...r, [key]: state }));
  };

  const runTemplates = async (templateIds: string[]): Promise<void> => {
    const cases = buildCases(templateIds, subjects);
    if (cases.length === 0) return;
    cancelRef.current = false;
    setProgress({ done: 0, total: cases.length });
    for (const [i, c] of cases.entries()) {
      if (cancelRef.current) break;
      await runCase(c);
      setProgress({ done: i + 1, total: cases.length });
    }
    setProgress(null);
  };

  const profileChips: ProfileChip[] = [{ id: null, name: NO_PROFILE_LABEL, selected: selected.includes(null) }, ...profiles.map((p) => ({ id: p.id, name: p.name, scope: p.key_id ? 'propio' : 'global', selected: selected.includes(p.id) }))];

  const templateRows: TemplateRow[] = templates.map((t) => ({
    template: t,
    pdf: pdfs[t.id],
    summary: summarize(buildCases([t.id], subjects).map((c) => runs[caseKey(c)]).filter((s): s is RunState => !!s)),
  }));

  // Results in matrix order (templates × every subject), only for cases that ran
  const results: ResultRow[] = buildCases(
    templates.map((t) => t.id),
    allSubjects(profiles.map((p) => p.id)),
  )
    .filter((c) => !!runs[caseKey(c)])
    .map((c) => {
      const state = runs[caseKey(c)];
      const result = state.status === 'done' ? state.result : null;
      const profile = profiles.find((p) => p.id === c.profileId);
      const thumb = resultThumb(state);
      return {
        testCase: c,
        state,
        templateName: templateName(c.template),
        profileName: c.profileId === null ? NO_PROFILE_LABEL : (profile?.name ?? c.profileId),
        stampLabel: stampStyleLabel(caseStampStyle(c, result, profile)),
        thumb,
        previewable: state.status === 'done' && !!state.pdf,
        result,
        reason: failureReason(state),
        rejectedOk: expectedRejection(state),
      };
    });

  const previewTemplate = (t: TestTemplate): void => {
    const pdf = pdfs[t.id];
    if (pdf?.status === 'ready') setPreview({ title: t.name, description: t.description, filename: `${t.id}.pdf`, bytes: pdf.bytes, damaged: t.expect === 'rejected' });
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
    certificate: templatesQuery.data?.certificate,
    templatesLoading: templatesQuery.loading,
    templatesLoaded: !!templatesQuery.data,
    templatesOutdated,
    error: templatesOutdated ? null : (templatesQuery.error ?? profilesQuery.error),
    pdfError,
    profileChips,
    profilesLoaded: !!profilesQuery.data,
    noProfiles: !!profilesQuery.data && profiles.length === 0,
    toggleProfile,
    noProfileSelected: selected.includes(null),
    noProfileStyle,
    setNoProfileStyle,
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
