import { describe, expect, it } from 'vitest';
import type { AuditEntry } from '../types';
import { EMPTY_FILTERS, distinctActions, filterAudit } from './audit-filters';

const entry = (over: Partial<AuditEntry>): AuditEntry => ({
  id: '1',
  api_key_id: 'k1',
  key_name: 'SGD',
  action: 'sign',
  pfx_domain: 'sgd.gob.pe',
  pdf_hash: 'abc',
  pages_stamped: 1,
  success: true,
  error: null,
  ts: '2026-11-01T10:00:00Z',
  ...over,
});

const data = [entry({ id: '1' }), entry({ id: '2', success: false, error: 'PIN incorrecto', action: 'sign_membrete' }), entry({ id: '3', key_name: 'Numerador', pfx_domain: 'num.gob.pe' }), entry({ id: '4', action: 'sign_session', signer: { sub: 'u1', name: 'Juan Pérez', email: 'jp@gra.pe', dni: '12345678', mfa: true } })];

describe('filterAudit', () => {
  it('returns everything with empty filters', () => expect(filterAudit(data, EMPTY_FILTERS)).toHaveLength(4));
  it('filters by status', () => {
    expect(filterAudit(data, { ...EMPTY_FILTERS, status: 'error' }).map((e) => e.id)).toEqual(['2']);
    expect(filterAudit(data, { ...EMPTY_FILTERS, status: 'ok' })).toHaveLength(3);
  });
  it('filters by action', () => expect(filterAudit(data, { ...EMPTY_FILTERS, action: 'sign_membrete' })).toHaveLength(1));
  it('searches text case-insensitively', () => {
    expect(filterAudit(data, { ...EMPTY_FILTERS, text: 'numerador' }).map((e) => e.id)).toEqual(['3']);
    expect(filterAudit(data, { ...EMPTY_FILTERS, text: 'pin' }).map((e) => e.id)).toEqual(['2']);
  });
  it("searches the signer's name and DNI", () => {
    expect(filterAudit(data, { ...EMPTY_FILTERS, text: '12345678' }).map((e) => e.id)).toEqual(['4']);
    expect(filterAudit(data, { ...EMPTY_FILTERS, text: 'juan' }).map((e) => e.id)).toEqual(['4']);
    // The entity SGD label is searchable too
    expect(filterAudit(data, { ...EMPTY_FILTERS, text: 'huamanga' }, (e) => (e.id === '1' ? 'SGD de Huamanga' : '')).map((e) => e.id)).toEqual(['1']);
  });
  it('lists distinct actions', () => expect(distinctActions(data)).toEqual(['sign', 'sign_membrete', 'sign_session']));
});
