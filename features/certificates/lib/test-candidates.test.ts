import { describe, expect, it } from 'vitest';
import type { ServerCertificate } from '../types';
import { generateFailure, readyDnis, testCandidates, toggleAll } from './test-candidates';

const NOW = Date.parse('2026-12-28T00:00:00Z');
const user = (dni: string, full_name: string) => ({ dni, full_name, updated_at: '2026-12-28T00:00:00Z' });
const cert = (dni: string, over: Partial<ServerCertificate> = {}) => ({ dni, is_test: true, is_active: true, issuer: 'CN=RENIEC', not_after: '2027-12-28T00:00:00Z', ...over }) as ServerCertificate;
const USERS = [user('11111111', 'PÉREZ LÓPEZ ANA'), user('22222222', 'QUISPE ROJAS LUIS'), user('CE001', 'SMITH JOHN')];

describe('testCandidates', () => {
  const states = (certs: ServerCertificate[]): string[] => testCandidates(USERS, certs, '', NOW).map((c) => c.state);

  it('offers whoever has an 8-digit DNI and no test certificate in force', () => {
    expect(states([])).toEqual(['ready', 'ready', 'no-dni']);
    expect(states([cert('11111111')])).toEqual(['covered', 'ready', 'no-dni']);
  });

  it('offers to replace a generated one, not an uploaded one', () => {
    expect(states([cert('11111111', { issuer: 'CN=Tramitedoc TEST CA - NO CONFIAR' }), cert('22222222', { issuer: 'CN=Tramitedoc TEST Root CA - NO CONFIAR' })])).toEqual(['replace', 'covered', 'no-dni']);
  });

  it('ignores real, inactive and expired certificates', () => {
    expect(states([cert('11111111', { is_test: false }), cert('11111111', { is_active: false }), cert('22222222', { not_after: '2026-01-01T00:00:00Z' })])).toEqual(['ready', 'ready', 'no-dni']);
  });

  it('searches by name or DNI, without accents and in any order', () => {
    const found = (q: string): string[] => testCandidates(USERS, [], q, NOW).map((c) => c.user.dni);
    expect(found('ana perez')).toEqual(['11111111']);
    expect(found('2222')).toEqual(['22222222']);
  });
});

describe('select all', () => {
  it('takes only who can get one', () => {
    expect(readyDnis(testCandidates(USERS, [cert('11111111')], '', NOW))).toEqual(['22222222']);
  });

  it('adds the missing ones, then removes them, keeping the choices outside the search', () => {
    const all = toggleAll(new Set(['9', '1']), ['1', '2']);
    expect([...all]).toEqual(['9', '1', '2']);
    expect([...toggleAll(all, ['1', '2'])]).toEqual(['9']);
  });
});

describe('generateFailure', () => {
  it('explains an API without the route and keeps the rest', () => {
    expect(generateFailure(404, 'Not Found')).toContain('reinicia la API');
    expect(generateFailure(404, 'La entidad no tiene un usuario con ese DNI')).toContain('ese DNI');
  });
});
