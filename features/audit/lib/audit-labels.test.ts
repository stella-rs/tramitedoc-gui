import { describe, expect, it } from 'vitest';
import type { AuditEntry } from '../types';
import { actionLabel, actorOf, subjectOf } from './audit-labels';

const entry = (over: Partial<AuditEntry>): AuditEntry => ({ id: '1', api_key_id: null, key_name: null, action: 'key.create', pfx_domain: null, pdf_hash: null, pages_stamped: null, success: true, error: null, ts: '2026-12-28T10:00:00Z', ...over });
const admin = { type: 'admin' as const, sub: 'u1', name: 'Ana', email: 'a@gra.pe', dni: '' };

describe('audit labels', () => {
  it('names the actions and keeps the unknown ones', () => {
    expect(actionLabel('certificate.delete')).toBe('Eliminó un certificado');
    expect(actionLabel('nuevo.algo')).toBe('nuevo.algo');
  });

  it('says who: administrator, signer, system or nobody known', () => {
    expect(actorOf(entry({ kind: 'event', actor: admin }))).toEqual({ name: 'Ana', note: 'Administrador' });
    expect(actorOf(entry({ kind: 'event', actor: { ...admin, name: '', email: '' } }))?.name).toBe('u1');
    expect(actorOf(entry({ signer: { sub: 's', name: 'Juan', email: '', dni: '12345678', mfa: true } }))).toEqual({ name: 'Juan', note: 'DNI 12345678 · 2FA' });
    expect(actorOf(entry({ kind: 'event', key_name: 'SGD', actor: { ...admin, type: 'system', name: '', sub: '' } }))).toEqual({ name: 'SGD', note: 'Sistema' });
    expect(actorOf(entry({ kind: 'event', actor: null }))).toBeNull();
  });

  it('says on what', () => {
    expect(subjectOf(entry({ kind: 'event', target: { type: 'certificate', id: 'c1', name: 'Firma' }, fields: 'name, is_active' }))).toEqual({ title: 'Firma', note: 'Campos: nombre, activo' });
    expect(subjectOf(entry({ kind: 'event', target: { type: 'document_type', id: '001', name: null }, detail: 'visto_bueno' }))).toEqual({ title: 'Tipo 001', note: 'V°B°' });
    expect(subjectOf(entry({ kind: 'event', action: 'users.sync', detail: '3' }))).toEqual({ title: '3 con cambios', note: '' });
    expect(subjectOf(entry({ action: 'sign_document', cert_subject: 'CN=JUAN', pages_stamped: 2, pdf_hash: 'abcdef0123456789' }))).toEqual({ title: 'CN=JUAN', note: '2 pág. · SHA-256 abcdef012345…' });
  });
});
