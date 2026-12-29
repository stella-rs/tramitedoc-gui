import { describe, expect, it } from 'vitest';
import type { DocTypeStamp, DocumentType } from '../types';
import { emptyStampForm, STAMP_CONFLICT, stampAuthor, stampFormFrom, stampInputFrom, stampPagesSummary, stampPositionSummary, sameStampForm, stampDrafts, stampSaveError, typeStampRows } from './doc-type-stamps';

const stamp = (code: string, style: DocTypeStamp['stamp_style'], extra: Partial<DocTypeStamp> = {}): DocTypeStamp => ({
  code,
  stamp_style: style,
  page_mode: 'last',
  pages: [],
  stamp_x: 0.6,
  stamp_y: 0.12,
  locked: true,
  version: 3,
  updated_by: 'sgd:k1',
  updated_at: '2026-12-20T10:00:00Z',
  ...extra,
});

const type = (code: string, name: string): DocumentType => ({ code, name, group: '', active: true, sgd_template_sha256: null, template: null, in_sync: true, guide: null, pdf: null });

describe('stampInputFrom', () => {
  it('builds the PUT body with the version read', () => {
    const r = stampInputFrom(stampFormFrom(stamp('OFI', 'firma')), 3);
    expect(r).toEqual({ input: { page_mode: 'last', pages: undefined, stamp_x: 0.6, stamp_y: 0.12, locked: true, version: 3 } });
  });

  it('parses the list of pages', () => {
    const r = stampInputFrom({ ...emptyStampForm('OFI'), pageMode: 'list', pages: '1, 3-4' });
    expect('input' in r && r.input.pages).toEqual([1, 3, 4]);
  });

  it('rejects a missing type, an empty or long list and a position off the page', () => {
    expect(stampInputFrom(emptyStampForm(''))).toEqual({ error: 'Elige el tipo de documento.' });
    expect(stampInputFrom({ ...emptyStampForm('OFI'), pageMode: 'list', pages: '' })).toEqual({ error: 'Indica al menos una página.' });
    expect(stampInputFrom({ ...emptyStampForm('OFI'), pageMode: 'list', pages: '1-51' })).toEqual({ error: 'Como máximo 50 páginas.' });
    expect('error' in stampInputFrom({ ...emptyStampForm('OFI'), pageMode: 'list', pages: 'a' })).toBe(true);
    expect(stampInputFrom({ ...emptyStampForm('OFI'), position: { x: 1.2, y: 0 } })).toEqual({ error: 'La posición debe estar dentro de la página.' });
  });
});

describe('summaries', () => {
  it('describes pages, position and author', () => {
    expect(stampPagesSummary({ page_mode: 'list', pages: [1, 2] })).toBe('Lista: 1, 2');
    expect(stampPagesSummary({ page_mode: 'first', pages: [] })).toBe('Primera');
    expect(stampPositionSummary({ stamp_x: 0.6, stamp_y: 0.125 })).toBe('60 % · 12.5 %');
    expect(stampPositionSummary({ stamp_x: 0, stamp_y: 0 })).toBe('Por defecto');
    expect(stampAuthor('sgd:k1')).toBe('SGD');
    expect(stampAuthor('console:u1')).toBe('Consola');
  });

  it('explains a conflict and a type out of the catalog', () => {
    expect(stampSaveError({ status: 409, message: 'x' })).toBe(STAMP_CONFLICT);
    expect(stampSaveError({ status: 404, message: 'x' })).toMatch(/ya no tiene ese tipo/);
    expect(stampSaveError({ status: 422, message: 'Datos inválidos' })).toBe('Datos inválidos');
  });
});

describe('typeStampRows', () => {
  it('has one row per active type with its stamps, by name, keeping types out of the catalog', () => {
    const rows = typeStampRows([stamp('OFI', 'visto_bueno'), stamp('ZZZ', 'firma'), stamp('OFI', 'firma')], [type('OFI', 'Oficio'), type('INF', 'Informe'), { ...type('OLD', 'Antiguo'), active: false }]);
    expect(rows.map((r) => [r.code, r.typeName, Object.keys(r.stamps).sort()])).toEqual([
      ['INF', 'Informe', []],
      ['OFI', 'Oficio', ['firma', 'visto_bueno']],
      ['ZZZ', '', ['firma']],
    ]);
  });
});

describe('stampDrafts', () => {
  it('drafts every style and detects changes', () => {
    const d = stampDrafts('OFI', { firma: stamp('OFI', 'firma') });
    expect([d.firma.own, d.visto_bueno.own, d.visto_bueno.pageMode, d.recibido.pageMode]).toEqual([true, false, 'all', 'first']);
    expect(sameStampForm(d.firma, { ...d.firma })).toBe(true);
    expect(sameStampForm(d.firma, { ...d.firma, locked: false })).toBe(false);
    expect(sameStampForm(d.firma, { ...d.firma, own: false })).toBe(false);
    expect(sameStampForm(d.recibido, { ...d.recibido, pageMode: 'last' })).toBe(true);
  });
});
