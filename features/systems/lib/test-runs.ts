import { profileStampStyle, STAMP_STYLE_LABELS, STAMP_STYLES } from '@/features/profiles/lib/stamp-style';
import type { StampStyle } from '@/features/profiles/types';
import type { PreviewDoc, ResultRow, ResultRowContext, ResultThumb, RunState, RunSummary, SystemProfile, TestCase, TestSignResult, TestSubject, Verdict } from '../types';
import { LOGO_ORIGIN_LABELS, resolveLogo } from './logos';
import { resultCertificateLabel } from './test-sign-body';

const NO_PROFILE = '-';

export const NO_PROFILE_LABEL = 'Sin perfil';

// A run without a profile is told apart by its stamp style
export const caseKey = (c: TestCase): string => `${c.template}|${c.profileId ?? (c.stampStyle ? `${NO_PROFILE}:${c.stampStyle}` : NO_PROFILE)}`;

// Templates × subjects, in template order (the order "Ejecutar todas" runs them)
export const buildCases = (templates: string[], subjects: TestSubject[]): TestCase[] => templates.flatMap((template) => subjects.map((s) => ({ template, ...s })));

// The selected profiles as subjects; "sin perfil" (null) signs with `noProfileStyle`
export const selectedSubjects = (selected: (string | null)[], noProfileStyle: StampStyle): TestSubject[] => selected.map((profileId) => ({ profileId, stampStyle: profileId === null ? noProfileStyle : null }));

// Every subject a result can belong to: "sin perfil" with each style, then the profiles
export const allSubjects = (profileIds: string[]): TestSubject[] => [...STAMP_STYLES.map((stampStyle) => ({ profileId: null, stampStyle })), ...profileIds.map((profileId) => ({ profileId, stampStyle: null }))];

// The style a case stamps with: what the API echoed, else the one asked for or the profile's
export const caseStampStyle = (c: TestCase, result: TestSignResult | null, profile: SystemProfile | undefined): StampStyle => result?.stamp_style ?? c.stampStyle ?? profileStampStyle(profile ?? {});

export const stampStyleLabel = (style: StampStyle): string => STAMP_STYLE_LABELS[style];

// The run was a negative case (the API must refuse the template)
export const expectsRejection = (result: TestSignResult): boolean => result.expect === 'rejected';

// Pass: signed and every signature validates (untrusted test CA is fine); negative template: the API refuses it
export const verdict = (state: RunState): Verdict => {
  if (state.status === 'running') return 'running';
  if (state.status === 'failed') return 'fail';
  const { ok, error, validation } = state.result;
  if (expectsRejection(state.result)) return !ok && !!error ? 'pass' : 'fail';
  return ok && !!validation?.valid ? 'pass' : 'fail';
};

// Note for a negative case that passed: the rejection message the API gave
export const expectedRejection = (state: RunState): string | null => {
  if (state.status !== 'done' || !expectsRejection(state.result) || verdict(state) !== 'pass') return null;
  return state.result.error;
};

// Why a finished case failed, for the results list
export const failureReason = (state: RunState): string | null => {
  if (state.status === 'failed') return state.error;
  if (state.status !== 'done' || verdict(state) === 'pass') return null;
  const r = state.result;
  if (expectsRejection(r)) return 'Se esperaba que la API rechazara este PDF, pero lo firmó.';
  if (!r.ok) return r.error || 'La firma falló.';
  if (!r.validation) return 'La API no devolvió la validación del PDF firmado.';
  const bad = r.validation.signatures.find((s) => !s.valid);
  return bad?.error || r.validation.message || 'La validación del PDF firmado no pasó.';
};

export const summarize = (states: RunState[]): RunSummary => {
  const s: RunSummary = { total: states.length, passed: 0, failed: 0, running: 0 };
  for (const state of states) {
    const v = verdict(state);
    if (v === 'pass') s.passed++;
    else if (v === 'fail') s.failed++;
    else s.running++;
  }
  return s;
};

// The system's own profiles first, then the global ones, each by name; other systems' profiles are left out
export const profilesForSystem = (profiles: SystemProfile[], keyId: string): SystemProfile[] => profiles.filter((p) => p.key_id === keyId || p.key_id === null).sort((a, b) => Number(a.key_id === null) - Number(b.key_id === null) || a.name.localeCompare(b.name));

// Template size for the table: KB (at least 1) or MB
export const formatBytes = (n: number): string => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

// Card thumbnail: the signed PDF's first page or an icon; negative outputs never reach pdf.js (may be damaged)
export const resultThumb = (state: RunState): ResultThumb => {
  if (state.status === 'running') return { kind: 'running' };
  if (state.status === 'done' && state.pdf && !expectsRejection(state.result)) return { kind: 'pdf', bytes: state.pdf };
  return verdict(state) === 'pass' ? { kind: 'rejected' } : { kind: 'failed' };
};

// Signed PDF file name: the API's, or one built from the template
export const signedFilename = (row: Pick<ResultRow, 'result' | 'testCase'>): string => row.result?.filename || `${row.testCase.template}-firmado.pdf`;

// The preview of a result's signed PDF (download only for a negative template); null when nothing was signed
export const resultPreview = (row: Pick<ResultRow, 'state' | 'result' | 'testCase' | 'templateName' | 'profileName' | 'stampLabel'>): PreviewDoc | null => {
  if (row.state.status !== 'done' || !row.state.pdf) return null;
  return { title: `${row.templateName} · firmado`, description: `${row.profileName} · Sello: ${row.stampLabel}`, filename: signedFilename(row), bytes: row.state.pdf, damaged: expectsRejection(row.state.result) };
};

// One result card's data, shared by the system and entity test tabs
export const resultRow = (c: TestCase, state: RunState, ctx: ResultRowContext): ResultRow => {
  const result = state.status === 'done' ? state.result : null;
  const style = caseStampStyle(c, result, ctx.profile);
  return {
    testCase: c,
    state,
    templateName: ctx.templateName,
    profileName: c.profileId === null ? NO_PROFILE_LABEL : (ctx.profile?.name ?? c.profileId),
    stampLabel: stampStyleLabel(style),
    certificateLabel: resultCertificateLabel(result),
    logoLabel: ctx.logos ? LOGO_ORIGIN_LABELS[resolveLogo(style, ctx.logos.own, ctx.logos.inherited).origin] : '',
    thumb: resultThumb(state),
    previewable: state.status === 'done' && !!state.pdf,
    result,
    reason: failureReason(state),
    rejectedOk: expectedRejection(state),
  };
};
