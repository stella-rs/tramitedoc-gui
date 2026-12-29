import type { TenantUser } from '@/features/tenants/types';
import { fold } from '@/lib/format';
import type { ServerCertificate, TestCandidate, TestCandidateState } from '../types';

// Users drawn at once; the search finds the rest
export const MAX_CANDIDATES = 100;

const OUTDATED = 'Esta versión de tramitedoc-api aún no genera certificados de prueba. Actualiza y reinicia la API.';

// Made by the API (its test CA), not an uploaded .pfx: only these can be regenerated
export const isGenerated = (c: Pick<ServerCertificate, 'is_test' | 'issuer'>): boolean => !!c.is_test && c.issuer.includes('Tramitedoc TEST CA');

// The entity's SGD users that match every word of the search, and whether each can get a test certificate
export const testCandidates = (users: TenantUser[], certificates: ServerCertificate[], search: string, now = Date.now()): TestCandidate[] => {
  const words = fold(search).split(/\s+/).filter(Boolean);
  const current = certificates.filter((c) => c.is_test && c.is_active && Date.parse(c.not_after) > now);
  const covered = new Set(current.map((c) => c.dni));
  const generated = new Set(current.filter(isGenerated).map((c) => c.dni));
  const stateOf = (dni: string): TestCandidateState => (!/^\d{8}$/.test(dni) ? 'no-dni' : generated.has(dni) ? 'replace' : covered.has(dni) ? 'covered' : 'ready');
  return users
    .filter((u) => {
      const text = fold(`${u.full_name} ${u.dni}`);
      return words.every((w) => text.includes(w));
    })
    .map((user) => ({ user, state: stateOf(user.dni) }));
};

// DNIs without a certificate that can get one ("select all" never replaces the ones there are)
export const readyDnis = (candidates: TestCandidate[]): string[] => candidates.filter((c) => c.state === 'ready').map((c) => c.user.dni);

// Adds every DNI, or takes them all out when all were already chosen; choices outside `dnis` stay
export const toggleAll = (chosen: ReadonlySet<string>, dnis: string[]): Set<string> => {
  const next = new Set(chosen);
  const all = dnis.every((d) => chosen.has(d));
  for (const d of dnis) {
    if (all) next.delete(d);
    else next.add(d);
  }
  return next;
};

// An API without the route answers a bare "Not Found"; its own 404s come in Spanish
export const generateFailure = (status: number, message: string): string => (status === 404 && message === 'Not Found' ? OUTDATED : message);
