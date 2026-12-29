import { describe, expect, it } from 'vitest';
import type { DocumentType } from '../types';
import { MAX_DOCX_BYTES, templateSyncState, validateDocx, validateTypePdf } from './document-templates';

const docx = (size = 8): Uint8Array => {
  const b = new Uint8Array(size);
  b.set([0x50, 0x4b, 0x03, 0x04]);
  return b;
};
const meta = { sha256: 'a', size_bytes: 1, filename: 'oficio.docx', source: 'console' as const, updated_at: '' };
const type = (over: Partial<DocumentType>): DocumentType => ({ code: 'OFI', name: 'Oficio', group: 'Externos', active: true, sgd_template_sha256: null, template: null, in_sync: false, guide: null, pdf: null, ...over });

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

describe('validateTypePdf', () => {
  it('only takes PDFs of up to 10 MB', () => {
    const pdf = (size: number): Uint8Array => {
      const bytes = new Uint8Array(size);
      bytes.set([0x25, 0x50, 0x44, 0x46]);
      return bytes;
    };
    expect(validateTypePdf({ bytes: pdf(20) })).toBeNull();
    expect(validateTypePdf({ bytes: new Uint8Array(20) })).toMatch(/PDF válido/);
    expect(validateTypePdf({ bytes: pdf(MAX_DOCX_BYTES + 1) })).toMatch(/10 MB/);
  });
});
