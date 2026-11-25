import { describe, expect, it } from 'vitest';
import type { Certificate } from '@/features/agent/types';
import { buildSignRequest, certificateRequiresPin, effectiveCertificateId, filterCertificates, isCertificateExpired, togglePageIn } from './sign-request';
import type { SignChoices, SignRequestContext } from '../types';

const NOW = new Date('2026-06-01T00:00:00Z');

const cert = (over: Partial<Certificate>): Certificate => ({
  id: 'c1',
  subject: '',
  issuer: 'RENIEC',
  serial_number: '1',
  not_before: '2025-01-01T00:00:00Z',
  not_after: '2027-01-01T00:00:00Z',
  dni: '12345678',
  common_name: 'PEREZ JUAN',
  is_valid: true,
  source: 'pkcs11',
  ...over,
});

const ctx: SignRequestContext = {
  localPath: '/docs/a.pdf',
  filename: 'a.pdf',
  certificateId: 'c1',
  pin: '1234',
  requiresPin: true,
  ciudad: 'Ayacucho',
  cargo: 'Jefe',
  logoUrl: '',
  clientName: 'Firma Desktop',
  clientVersion: '0.1.0',
};

const choices: SignChoices = { mode: 'firma', tab: 'quick', motivo: 'Doy fe', lugar: 'Lima, Peru', pageMode: 'list', selectedPages: [2, 3], stampPos: { x: 0.123456, y: 0.5 } };

describe('effectiveCertificateId', () => {
  it('prefers the user pick, else the first valid, else any', () => {
    const certs = [cert({ id: 'old', not_after: '2026-01-01T00:00:00Z' }), cert({ id: 'a' }), cert({ id: 'b' })];
    expect(effectiveCertificateId(certs, '', NOW)).toBe('a');
    expect(effectiveCertificateId(certs, 'b', NOW)).toBe('b');
    expect(effectiveCertificateId(certs, 'old', NOW)).toBe('a');
    expect(effectiveCertificateId([cert({ id: 'x', is_valid: false })], '', NOW)).toBe('x');
    expect(effectiveCertificateId([], '', NOW)).toBe('');
  });
});

describe('certificateRequiresPin', () => {
  it('asks for a PIN on macOS/Linux except for Keychain certificates', () => {
    const certs = [cert({ id: 'k', source: 'macos-keychain' }), cert({ id: 'p' })];
    expect(certificateRequiresPin(certs, 'p', true)).toBe(true);
    expect(certificateRequiresPin(certs, 'k', true)).toBe(false);
    expect(certificateRequiresPin(certs, 'p', false)).toBe(false);
  });
});

describe('buildSignRequest', () => {
  it('quick firma: first page, chosen motivo, cargo and PIN', () => {
    const r = buildSignRequest(choices, ctx);
    expect(r).toMatchObject({ motivo: 'Doy fe', cargo: 'Jefe', lugar: 'Ayacucho, Peru', page_mode: 'first', pages: [], visto_bueno: false, pin: '1234', stamp_x: 0 });
  });

  it('quick visto bueno: fixed motivo, no cargo', () => {
    const r = buildSignRequest({ ...choices, mode: 'visto_bueno' }, ctx);
    expect(r).toMatchObject({ motivo: 'Doy V° B°', cargo: '', visto_bueno: true, page_mode: 'first' });
  });

  it('advanced: pages, rounded stamp position and lugar', () => {
    const r = buildSignRequest({ ...choices, tab: 'advanced' }, { ...ctx, requiresPin: false });
    expect(r).toMatchObject({ page_mode: 'list', pages: [2, 3], stamp_x: 0.1235, stamp_y: 0.5, lugar: 'Lima, Peru', cargo: 'Jefe', pin: undefined });
    expect(buildSignRequest({ ...choices, tab: 'advanced', pageMode: 'all' }, ctx).pages).toEqual([]);
  });
});

describe('helpers', () => {
  it('toggles pages sorted', () => {
    expect(togglePageIn([3, 1], 2)).toEqual([1, 2, 3]);
    expect(togglePageIn([1, 2], 1)).toEqual([2]);
  });

  it('filters by name or DNI and flags expired certificates', () => {
    const certs = [cert({ id: 'a', common_name: 'QUISPE ANA', dni: '70000001' }), cert({ id: 'b' })];
    expect(filterCertificates(certs, 'quispe').map((c) => c.id)).toEqual(['a']);
    expect(filterCertificates(certs, '7000').map((c) => c.id)).toEqual(['a']);
    expect(isCertificateExpired(cert({ not_after: '2026-01-01T00:00:00Z' }), NOW)).toBe(true);
    expect(isCertificateExpired(cert({}), NOW)).toBe(false);
  });
});

describe('buildSignRequest with a logo and a profile', () => {
  const profile = { id: 'p1', key_id: 'k1', name: 'SGD · Oficio', stamp_x: 0.6, stamp_y: 0.3, page_mode: 'first' as const, pages: [], reason: 'Soy el autor', cargo: '', lugar: 'Huamanga', visto_bueno: false, stamp_style: 'firma' as const };

  it('passes an uploaded PNG as its staged path and inline', () => {
    const req = buildSignRequest(choices, { ...ctx, logo: { name: 'logo.png', bytes: new Uint8Array(), base64: 'iVBO', path: '/docs/logo.png' } });
    expect(req.logo_path).toBe('/docs/logo.png');
    expect(req.logo_base64).toBe('iVBO');
  });

  it('sends no logo field without an upload (the agent default)', () => {
    const req = buildSignRequest(choices, ctx);
    expect(req.logo_path).toBeUndefined();
    expect(req.logo_base64).toBeUndefined();
  });

  it('places the stamp with the profile in the advanced tab', () => {
    const req = buildSignRequest({ ...choices, tab: 'advanced', profile }, ctx);
    expect(req).toMatchObject({ stamp_x: 0.6, stamp_y: 0.3, page_mode: 'first', pages: [], motivo: 'Soy el autor', lugar: 'Huamanga', stamp_style: 'firma', visto_bueno: false });
  });

  it('ignores the profile in the quick tab', () => {
    expect(buildSignRequest({ ...choices, profile }, ctx).stamp_x).toBe(0);
  });
});
