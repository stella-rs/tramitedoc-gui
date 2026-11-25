import { describe, expect, it } from 'vitest';
import type { TestSignChoices, TestSignPdfResult } from '../types';
import { buildTestSignPdfBody, testDefaultLogoLabel, testSignSummary } from './test-sign-pdf';

const base: TestSignChoices = {
  file: { name: 'oficio.pdf', bytes: new Uint8Array([0x25, 0x50, 0x44, 0x46]) },
  mode: 'firma',
  tenantId: '',
  certificateChoice: 'builtin',
  logo: null,
  profileId: '',
  stampPos: { x: 0, y: 0 },
  pageMode: 'first',
  selectedPages: [],
  motivo: 'Soy el autor del documento',
};

describe('buildTestSignPdfBody', () => {
  it('signs with the built-in certificate and default spot by default', () => {
    expect(buildTestSignPdfBody(base)).toEqual({ pdf_base64: 'JVBERg==', filename: 'oficio.pdf', stamp_style: 'firma', page_mode: 'first', motivo: 'Soy el autor del documento' });
  });

  it('sends the entity and its test certificate, but never names the built-in one', () => {
    expect(buildTestSignPdfBody({ ...base, tenantId: 't1', certificateChoice: 'c1' })).toMatchObject({ tenant: 't1', certificate_id: 'c1' });
    expect(buildTestSignPdfBody({ ...base, tenantId: 't1' }).certificate_id).toBeUndefined();
    expect(buildTestSignPdfBody({ ...base, certificateChoice: 'c1' }).certificate_id).toBeUndefined();
  });

  it('sends an uploaded logo inline', () => {
    expect(buildTestSignPdfBody({ ...base, logo: { base64: 'iVBO' } }).logo_png_base64).toBe('iVBO');
  });

  it('lets a profile place the stamp instead of the manual choices', () => {
    const body = buildTestSignPdfBody({ ...base, profileId: 'p1', stampPos: { x: 0.5, y: 0.5 } });
    expect(body.profile_id).toBe('p1');
    expect(body.stamp_x).toBeUndefined();
    expect(body.page_mode).toBeUndefined();
  });

  it('sends the clicked point, the page list and the V°B° reason', () => {
    expect(buildTestSignPdfBody({ ...base, mode: 'visto_bueno', stampPos: { x: 0.25, y: 0.75 }, pageMode: 'list', selectedPages: [2, 3] })).toMatchObject({ stamp_style: 'visto_bueno', stamp_x: 0.25, stamp_y: 0.75, page_mode: 'list', pages: [2, 3], motivo: 'Doy V° B°' });
  });
});

describe('test signature summary', () => {
  it('names the certificate and the logo used', () => {
    const r = { certificate: { id: 'c', subject: 'CN=PRUEBA', source: 'tenant' }, logo_source: 'upload', pages_stamped: 1, duration_ms: 90 } as TestSignPdfResult;
    expect(testSignSummary(r)).toEqual(['Certificado de prueba de la entidad: CN=PRUEBA', 'Logo subido para esta firma', '1 página(s) sellada(s) · 90 ms']);
    expect(testSignSummary({ ...r, certificate: { ...r.certificate, source: 'builtin' }, logo_source: 'default' })[0]).toMatch(/interno/);
    expect(testSignSummary({ ...r, logo_source: 'profile' })[1]).toBe('Logo del perfil de firma');
  });

  it('describes the default logo', () => {
    expect(testDefaultLogoLabel('')).toMatch(/servidor/);
    expect(testDefaultLogoLabel('t1')).toMatch(/entidad/);
  });
});
