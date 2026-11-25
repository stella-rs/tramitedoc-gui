import { describe, expect, it } from 'vitest';
import type { DocumentType, TenantSample } from '../types';
import { MAX_DOCX_BYTES, freeSamples, sampleForType, sampleTypeNames, templateSyncState, typeGuide, typesWithoutSample, validateDocx } from './document-templates';

const docx = (size = 8): Uint8Array => {
  const b = new Uint8Array(size);
  b.set([0x50, 0x4b, 0x03, 0x04]);
  return b;
};
const meta = { sha256: 'a', size_bytes: 1, filename: 'oficio.docx', source: 'console' as const, updated_at: '' };
const type = (over: Partial<DocumentType>): DocumentType => ({ code: 'OFI', name: 'Oficio', group: 'Externos', active: true, sgd_template_sha256: null, template: null, in_sync: false, sample: null, guide: null, ...over });
const sample = (over: Partial<TenantSample>): TenantSample => ({ id: 's1', tenant_id: 't', name: 'Oficio', description: null, filename: 'o.pdf', pages: 1, size_bytes: 1, sha256: 'x', profile_id: null, stamp_style: 'recibido', doc_type_code: 'OFI', created_at: '', updated_at: '', ...over });

describe('validateDocx', () => {
  it('accepts a .docx up to 10 MB', () => {
    expect(validateDocx({ name: 'Oficio.DOCX', bytes: docx() })).toBeNull();
    expect(validateDocx({ name: 'a.docx', bytes: docx(MAX_DOCX_BYTES + 1) })).toMatch(/10 MB/);
  });

  it('rejects other extensions and non-ZIP content', () => {
    expect(validateDocx({ name: 'a.doc', bytes: docx() })).toMatch(/\.docx/);
    expect(validateDocx({ name: 'a.docx', bytes: new Uint8Array([1, 2, 3, 4]) })).toMatch(/válido/);
  });
});

describe('templateSyncState', () => {
  it('derives the status in the SGD', () => {
    expect(templateSyncState(type({ template: meta, in_sync: true }))).toBe('synced');
    expect(templateSyncState(type({ template: meta, in_sync: false }))).toBe('pending');
    expect(templateSyncState(type({ sgd_template_sha256: 'abc' }))).toBe('sgd_only');
    expect(templateSyncState(type({}))).toBe('none');
  });
});

describe('samples by type', () => {
  const linked = sample({});
  const free = sample({ id: 's2', doc_type_code: null });

  it('finds the type PDF and its guide', () => {
    expect(sampleForType(type({}), [free, linked])).toBe(linked);
    expect(sampleForType(type({ code: 'MEM' }), [linked])).toBeNull();
    expect(typeGuide(linked)).toBe('style:recibido');
    expect(typeGuide(null)).toBe('');
  });

  it('lists free samples and the types they can link to', () => {
    expect(freeSamples([linked, free])).toEqual([free]);
    expect(typesWithoutSample([type({}), type({ code: 'MEM', name: 'Memorándum' })], [linked]).map((t) => t.code)).toEqual(['MEM']);
  });

  it('names linked samples by their type', () => {
    expect(sampleTypeNames([type({})], [linked, free]).get('s1')).toBe('Oficio');
    expect(sampleTypeNames([type({})], [linked, free]).has('s2')).toBe(false);
  });
});
