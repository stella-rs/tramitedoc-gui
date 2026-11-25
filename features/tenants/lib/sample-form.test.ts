import { describe, expect, it } from 'vitest';
import type { TenantSample } from '../types';
import { MAX_SAMPLE_BYTES, nameFromPdf, sampleFormProblem, sampleSaveError, sampleToForm, toCreateSampleInput, toUpdateSampleInput, validateSamplePdf } from './sample-form';

const pdf = (size = 16): Uint8Array => {
  const bytes = new Uint8Array(size);
  bytes.set([0x25, 0x50, 0x44, 0x46, 0x2d]);
  return bytes;
};
const file = { name: 'Oficio 2026.pdf', bytes: pdf(), path: null };
const sample: TenantSample = { id: 's1', tenant_id: 't1', name: 'Oficio', description: null, filename: 'oficio.pdf', pages: 1, size_bytes: 10, sha256: 'x', profile_id: 'p1', stamp_style: null, created_at: '', updated_at: '' };

describe('sample PDF', () => {
  it('names the sample after the file', () => {
    expect(nameFromPdf('C:\\\\docs\\\\Oficio 2026.PDF')).toBe('Oficio 2026');
  });

  it('accepts a PDF up to 10 MB', () => {
    expect(validateSamplePdf(file)).toBeNull();
    expect(validateSamplePdf({ name: 'a.pdf', bytes: pdf(MAX_SAMPLE_BYTES + 1) })).toMatch(/10 MB/);
    expect(validateSamplePdf({ name: 'a.png', bytes: pdf() })).toMatch(/PDF/);
    expect(validateSamplePdf({ name: 'a.pdf', bytes: new Uint8Array([1, 2, 3, 4, 5]) })).toMatch(/PDF/);
  });

  it('needs the PDF and a name to create', () => {
    expect(sampleFormProblem({ name: 'x', description: '', guide: '' }, null, true)).toMatch(/PDF/);
    expect(sampleFormProblem({ name: ' ', description: '', guide: '' }, file, true)).toMatch(/nombre/);
    expect(sampleFormProblem({ name: 'x', description: '', guide: '' }, null, false)).toBeNull();
  });
});

describe('payloads', () => {
  it('sends one guide at most on create', () => {
    expect(toCreateSampleInput({ name: ' Oficio ', description: '', guide: 'style:recibido' }, file)).toEqual({ name: 'Oficio', pdf_base64: 'JVBERi0AAAAAAAAAAAAAAA==', filename: 'Oficio 2026.pdf', stamp_style: 'recibido' });
    expect(toCreateSampleInput({ name: 'Oficio', description: 'De mesa', guide: 'profile:p1' }, file)).toMatchObject({ description: 'De mesa', profile_id: 'p1' });
    expect(toCreateSampleInput({ name: 'Oficio', description: '', guide: '' }, file, 'OFI').doc_type_code).toBe('OFI');
  });

  it('patches only what changed and clears the other guide', () => {
    expect(toUpdateSampleInput(sample, sampleToForm(sample))).toEqual({});
    expect(toUpdateSampleInput(sample, { ...sampleToForm(sample), guide: 'style:firma' })).toEqual({ profile_id: null, stamp_style: 'firma' });
    expect(toUpdateSampleInput(sample, { name: 'Oficio múltiple', description: 'x', guide: '' })).toEqual({ name: 'Oficio múltiple', description: 'x', profile_id: null });
  });

  it('explains a duplicate name', () => {
    expect(sampleSaveError(409, 'conflict')).toMatch(/Ya existe/);
    expect(sampleSaveError(409, 'Ese tipo ya tiene un PDF de prueba')).toBe('Ese tipo ya tiene un PDF de prueba');
    expect(sampleSaveError(422, 'bad')).toBe('bad');
  });
});
