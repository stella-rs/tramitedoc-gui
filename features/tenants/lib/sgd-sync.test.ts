import { describe, expect, it } from 'vitest';
import type { SgdReport } from '../types';
import { checkRows, reportFor, syncState } from './sgd-sync';

const now = new Date('2026-11-25T12:00:00Z');

describe('syncState', () => {
  it('is synced under 26 hours, stale after, never without a report', () => {
    expect(syncState({ reported_at: '2026-11-24T11:00:00Z' }, now)).toBe('synced');
    expect(syncState({ reported_at: '2026-11-24T09:59:00Z' }, now)).toBe('stale');
    expect(syncState(undefined, now)).toBe('never');
    expect(syncState({ reported_at: 'no' }, now)).toBe('never');
  });

  it('picks the latest report of a credential', () => {
    const reports = [
      { key_id: 'a', reported_at: '2026-11-25T00:00:00Z' },
      { key_id: 'a', reported_at: '2026-11-20T00:00:00Z' },
    ] as SgdReport[];
    expect(reportFor(reports, 'a')?.reported_at).toBe('2026-11-25T00:00:00Z');
    expect(reportFor(reports, 'b')).toBeUndefined();
  });
});

describe('checkRows', () => {
  it('labels known checks in Spanish, in order, with ok/warning for booleans', () => {
    const rows = checkRows({ smtp: false, tramitedoc: true, extra_flag: 'x' });
    expect(rows.map((r) => r.label)).toEqual(['Conexión con tramitedoc', 'Correo (SMTP)', 'extra_flag']);
    expect(rows[0]).toMatchObject({ tone: 'ok', value: 'Correcto' });
    expect(rows[1]).toMatchObject({ tone: 'warning', value: 'Con problemas' });
    expect(rows[2]).toMatchObject({ tone: 'info', value: 'x' });
  });

  it('summarises the templates object', () => {
    expect(checkRows({ templates: { with_template: 7, total: 9 } })[0]).toMatchObject({ value: '7 de 9 tipos con plantilla', tone: 'warning' });
    expect(checkRows({ templates: { with_template: 9, total: 9 } })[0].tone).toBe('ok');
  });

  it('shows other objects raw and survives no checks', () => {
    expect(checkRows({ zitadel: { issuer: 'x' } })[0].value).toBe('{"issuer":"x"}');
    expect(checkRows(null)).toEqual([]);
  });
});
