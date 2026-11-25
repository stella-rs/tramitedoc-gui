import { describe, expect, it } from 'vitest';
import type { RunState, TestSignResult, ValidatedSignature } from '../types';
import { allSubjects, buildCases, caseKey, caseStampStyle, expectedRejection, failureReason, formatBytes, profilesForSystem, resultPreview, resultRow, resultThumb, selectedSubjects, signedFilename, summarize, verdict } from './test-runs';

const sig = (over: Partial<ValidatedSignature> = {}): ValidatedSignature => ({
  field_name: 'Signature1',
  name: 'PRUEBA PEREZ JUAN CARLOS',
  dni: '12345678',
  location: '',
  reason: 'Firma Digital',
  date: '2026-11-13T10:00:00Z',
  is_visto_bueno: false,
  valid: true,
  structural_valid: true,
  crypto_valid: true,
  trust_chain_verified: false,
  error: '',
  width_pt: 200,
  height_pt: 60,
  ...over,
});

const result = (over: Partial<TestSignResult> = {}): TestSignResult => ({
  template: 'a4-1p',
  profile_id: null,
  ok: true,
  error: null,
  duration_ms: 120,
  pages_stamped: 1,
  filename: 'a4-1p-firmado.pdf',
  pdf_base64: 'JVBERi0=',
  validation: { valid: true, count: 1, message: 'Documento válido', signatures: [sig()] },
  ...over,
});

const done = (over: Partial<TestSignResult> = {}, pdf: Uint8Array | null = null): RunState => ({ status: 'done', result: result(over), pdf });

describe('buildCases / caseKey', () => {
  it('crosses templates and profiles in template order', () => {
    const cases = buildCases(
      ['a4-1p', 'a4-3p'],
      [
        { profileId: null, stampStyle: null },
        { profileId: 'p1', stampStyle: null },
      ],
    );
    expect(cases.map(caseKey)).toEqual(['a4-1p|-', 'a4-1p|p1', 'a4-3p|-', 'a4-3p|p1']);
  });

  it('tells "sin perfil" runs apart by stamp style', () => {
    const cases = buildCases(['a4-1p'], selectedSubjects([null, 'p1'], 'recibido'));
    expect(cases).toEqual([
      { template: 'a4-1p', profileId: null, stampStyle: 'recibido' },
      { template: 'a4-1p', profileId: 'p1', stampStyle: null },
    ]);
    expect(cases.map(caseKey)).toEqual(['a4-1p|-:recibido', 'a4-1p|p1']);
  });

  it('lists every subject: each style without a profile, then the profiles', () => {
    expect(allSubjects(['p1']).map((s) => s.profileId ?? s.stampStyle)).toEqual(['firma', 'visto_bueno', 'solo_logo', 'recibido', 'p1']);
  });
});

describe('verdict', () => {
  it('passes a valid signature even when the test CA is not trusted', () => {
    expect(verdict(done())).toBe('pass');
  });

  it('fails when signing failed, validation is missing or invalid, or the request failed', () => {
    expect(verdict(done({ ok: false, error: 'PFX inválido', validation: null }))).toBe('fail');
    expect(verdict(done({ validation: null }))).toBe('fail');
    expect(verdict(done({ validation: { valid: false, count: 1, message: 'x', signatures: [sig({ valid: false })] } }))).toBe('fail');
    expect(verdict({ status: 'failed', error: 'Error HTTP 500' })).toBe('fail');
    expect(verdict({ status: 'running' })).toBe('running');
  });
});

describe('failureReason', () => {
  it('explains the first problem found', () => {
    expect(failureReason(done())).toBeNull();
    expect(failureReason(done({ ok: false, error: 'PFX inválido', validation: null }))).toBe('PFX inválido');
    expect(failureReason(done({ validation: { valid: false, count: 1, message: 'm', signatures: [sig({ valid: false, error: 'Hash distinto' })] } }))).toBe('Hash distinto');
    expect(failureReason({ status: 'failed', error: 'sin red' })).toBe('sin red');
  });
});

describe('summarize', () => {
  it('counts passed, failed and running cases', () => {
    expect(summarize([done(), done({ ok: false }), { status: 'running' }])).toEqual({ total: 3, passed: 1, failed: 1, running: 1 });
  });
});

describe('negative templates (expect: rejected)', () => {
  const rejected = (over: Partial<TestSignResult>): RunState => done({ expect: 'rejected', ok: false, error: 'tabla xref dañada', validation: null, pdf_base64: null, ...over });

  it('passes when the API refuses the PDF with an error', () => {
    const s = rejected({});
    expect(verdict(s)).toBe('pass');
    expect(failureReason(s)).toBeNull();
    expect(expectedRejection(s)).toBe('tabla xref dañada');
  });

  it('fails when the API signs it anyway', () => {
    const s = rejected({ ok: true, error: null });
    expect(verdict(s)).toBe('fail');
    expect(failureReason(s)).toMatch(/rechazara/);
    expect(expectedRejection(s)).toBeNull();
  });
});

describe('profilesForSystem', () => {
  it('keeps the system own and global profiles, own first, each by name', () => {
    const profiles = [
      { id: '1', key_id: null, name: 'Global B' },
      { id: '2', key_id: 'k', name: 'Propio Z' },
      { id: '3', key_id: 'other', name: 'Ajeno' },
      { id: '4', key_id: null, name: 'Global A' },
      { id: '5', key_id: 'k', name: 'Propio A' },
    ];
    expect(profilesForSystem(profiles, 'k').map((p) => p.id)).toEqual(['5', '2', '4', '1']);
  });
});

describe('formatBytes', () => {
  it('shows KB (at least 1) or MB', () => {
    expect(formatBytes(100)).toBe('1 KB');
    expect(formatBytes(79605)).toBe('78 KB');
    expect(formatBytes(3 * 1024 * 1024)).toBe('3.0 MB');
  });
});

describe('caseStampStyle', () => {
  const c = { template: 'a4-1p', profileId: 'p1', stampStyle: null };

  it('prefers what the API echoed, then the asked style, then the profile', () => {
    expect(caseStampStyle(c, result({ stamp_style: 'solo_logo' }), { id: 'p1', key_id: null, name: 'P', stamp_style: 'recibido' })).toBe('solo_logo');
    expect(caseStampStyle({ ...c, profileId: null, stampStyle: 'recibido' }, result(), undefined)).toBe('recibido');
    expect(caseStampStyle(c, null, { id: 'p1', key_id: null, name: 'P', visto_bueno: true })).toBe('visto_bueno');
    expect(caseStampStyle(c, null, undefined)).toBe('firma');
  });
});

describe('resultThumb / resultPreview', () => {
  const pdf = new Uint8Array([1, 2, 3]);
  const row = (state: RunState) => ({ state, result: state.status === 'done' ? state.result : null, testCase: { template: 'a4-1p', profileId: null, stampStyle: 'firma' as const }, templateName: 'A4 · 1 página', profileName: 'Sin perfil', stampLabel: 'Firma digital' });

  it('shows the signed PDF when there is one', () => {
    expect(resultThumb(done({}, pdf))).toEqual({ kind: 'pdf', bytes: pdf });
    expect(resultPreview(row(done({}, pdf)))).toEqual({ title: 'A4 · 1 página · firmado', description: 'Sin perfil · Sello: Firma digital', filename: 'a4-1p-firmado.pdf', bytes: pdf, damaged: false });
  });

  it('shows an icon for running, failed and rejected runs, which have no preview', () => {
    expect(resultThumb({ status: 'running' })).toEqual({ kind: 'running' });
    expect(resultThumb({ status: 'failed', error: 'x' })).toEqual({ kind: 'failed' });
    expect(resultThumb(done({ ok: false, error: 'PFX inválido', pdf_base64: null, validation: null }))).toEqual({ kind: 'failed' });
    expect(resultThumb(done({ expect: 'rejected', ok: false, error: 'xref rota', pdf_base64: null, validation: null }))).toEqual({ kind: 'rejected' });
    expect(resultPreview(row({ status: 'failed', error: 'x' }))).toBeNull();
    // A negative template the API signed anyway: no thumbnail, preview only offers the download
    const signedBroken = done({ expect: 'rejected' }, pdf);
    expect(resultThumb(signedBroken)).toEqual({ kind: 'failed' });
    expect(resultPreview(row(signedBroken))?.damaged).toBe(true);
    expect(resultPreview(row(done()))).toBeNull();
  });

  it('names the signed file after the template when the API sends none', () => {
    expect(signedFilename({ result: result({ filename: '' }), testCase: { template: 'a4-3p', profileId: null, stampStyle: null } })).toBe('a4-3p-firmado.pdf');
  });
});

describe('resultRow', () => {
  const logo = { kind: 'firma' as const, sha256: 'e', content_type: 'image/png', size_bytes: 1, width: 1, height: 1, updated_at: '' };

  it('names the certificate and the logo source of a run', () => {
    const state = done({ certificate: { id: 'c', subject: 'CN=PRUEBA', source: 'tenant' }, stamp_style: 'firma' });
    const row = resultRow({ template: 'a4-1p', profileId: null, stampStyle: 'firma' }, state, { templateName: 'A4', profile: undefined, logos: { own: [], inherited: [logo] } });
    expect(row.certificateLabel).toBe('CN=PRUEBA');
    expect(row.logoLabel).toBe('Logo de la entidad');
    expect(row.profileName).toBe('Sin perfil');
    expect(row.stampLabel).toBe('Firma digital');
  });

  it('leaves the logo source empty while the logos are unknown', () => {
    expect(resultRow({ template: 'a4-1p', profileId: null, stampStyle: 'firma' }, { status: 'running' }, { templateName: 'A4', profile: undefined, logos: null }).logoLabel).toBe('');
  });
});
