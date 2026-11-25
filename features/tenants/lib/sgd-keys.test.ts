import { describe, expect, it } from 'vitest';
import { currentSgdKey, sgdLabels, sortSgdKeys, usableSgdKeys } from './sgd-keys';

const now = new Date('2026-11-25T00:00:00Z');
const key = (id: string, created: string, over: Partial<{ is_active: boolean; expires_at: string | null; tenant_id: string; name: string }> = {}) => ({ id, name: id, created_at: created, is_active: true, expires_at: null, ...over });

describe('SGD credentials', () => {
  const old = key('old', '2026-01-01T00:00:00Z');
  const fresh = key('new', '2026-10-01T00:00:00Z');
  const revoked = key('rev', '2026-11-01T00:00:00Z', { is_active: false });
  const expired = key('exp', '2026-11-10T00:00:00Z', { expires_at: '2026-11-20T00:00:00Z' });

  it('sorts newest first', () => {
    expect(sortSgdKeys([old, fresh, revoked]).map((k) => k.id)).toEqual(['rev', 'new', 'old']);
  });

  it('marks the newest usable one as in use', () => {
    expect(currentSgdKey([old, fresh, revoked, expired], now)?.id).toBe('new');
    expect(currentSgdKey([revoked], now)).toBeUndefined();
    expect(usableSgdKeys([old, fresh, revoked, expired], now).map((k) => k.id)).toEqual(['new', 'old']);
  });
});

describe('sgdLabels', () => {
  const names: Record<string, string> = { t1: 'GORE Ayacucho', t2: 'Huamanga' };
  const tenantName = (id: string | null | undefined): string => (id ? (names[id] ?? '') : '');

  it('names keys by their entity, adding the key name when there are several', () => {
    const labels = sgdLabels(
      [
        { id: 'a', name: 'SGD GORE', tenant_id: 't1' },
        { id: 'b', name: 'SGD Huamanga', tenant_id: 't2' },
        { id: 'c', name: 'SGD Huamanga 2', tenant_id: 't2' },
        { id: 'd', name: 'Numerador' },
      ],
      tenantName,
    );
    expect(labels.get('a')).toBe('SGD de GORE Ayacucho');
    expect(labels.get('b')).toBe('SGD de Huamanga · SGD Huamanga');
    expect(labels.get('d')).toBe('Numerador');
  });
});
