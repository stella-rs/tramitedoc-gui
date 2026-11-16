import { describe, expect, it } from 'vitest';
import type { PickedFile } from '@/lib/types';
import type { UploadRow } from '../types';
import { addFiles, isUploadable, nameFromFilename, rowPassword, rowProblem, runPool, skippedNotice, summarize } from './upload-rows';

const file = (name: string, size = 3): PickedFile => ({ name, bytes: new Uint8Array(size), path: null });
const row = (over: Partial<UploadRow>): UploadRow => ({ id: '1', file: file('a.pfx'), name: 'a', password: '', status: 'pending', error: null, ...over });

describe('nameFromFilename', () => {
  it('drops the extension (any case)', () => {
    expect(nameFromFilename('Juan Pérez.pfx')).toBe('Juan Pérez');
    expect(nameFromFilename('firma.P12')).toBe('firma');
  });
  it('drops folders', () => expect(nameFromFilename('C:\\certs\\ana.pfx')).toBe('ana'));
  it('keeps the file name when nothing is left', () => expect(nameFromFilename('.pfx')).toBe('.pfx'));
});

describe('addFiles', () => {
  let n = 0;
  const id = (): string => String(++n);
  it('adds pending rows named after the file, skipping non-certificates and duplicates', () => {
    const existing = [row({ file: file('ya.pfx') })];
    const { rows, ignored, duplicates } = addFiles(existing, [file('ana.pfx'), file('doc.pdf'), file('ya.pfx'), file('ana.pfx'), file('ana.pfx', 9)], id);
    expect(rows.map((r) => [r.name, r.status, r.password])).toEqual([
      ['ana', 'pending', ''],
      ['ana', 'pending', ''],
    ]);
    expect({ ignored, duplicates }).toEqual({ ignored: 1, duplicates: 2 });
  });
  it('notice lists what was skipped', () => {
    expect(skippedNotice({ ignored: 0, duplicates: 0 })).toBeNull();
    expect(skippedNotice({ ignored: 2, duplicates: 1 })).toBe('Se omitieron: 2 archivo(s) no son .pfx/.p12; 1 ya estaban en la lista.');
  });
});

describe('rowPassword', () => {
  it('uses the shared password when on and the row has none', () => expect(rowPassword({ password: '' }, { enabled: true, value: 's' })).toBe('s'));
  it('a row password overrides the shared one', () => expect(rowPassword({ password: 'p' }, { enabled: true, value: 's' })).toBe('p'));
  it('shared off: only the row password', () => expect(rowPassword({ password: '' }, { enabled: false, value: 's' })).toBe(''));
});

describe('rows', () => {
  it('pending and failed rows are uploadable', () => {
    expect(['pending', 'error', 'uploading', 'uploaded'].map((status) => isUploadable(row({ status: status as UploadRow['status'] })))).toEqual([true, true, false, false]);
  });
  it('a blank name is a problem', () => {
    expect(rowProblem(row({ name: '  ' }))).toBe('El nombre es obligatorio.');
    expect(rowProblem(row({}))).toBeNull();
  });
  it('summarize counts each status', () => {
    expect(summarize([row({}), row({ status: 'error' }), row({ status: 'uploaded' }), row({ status: 'uploaded' })])).toEqual({ total: 4, pending: 1, uploading: 0, uploaded: 2, failed: 1 });
  });
});

describe('runPool', () => {
  it('visits every item in order with at most `limit` at once', async () => {
    let running = 0;
    let peak = 0;
    const started: number[] = [];
    await runPool([1, 2, 3, 4, 5, 6, 7], 3, async (i) => {
      started.push(i);
      running++;
      peak = Math.max(peak, running);
      await new Promise((r) => setTimeout(r, 5));
      running--;
    });
    expect(started).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(peak).toBe(3);
  });
  it('an empty list does nothing', async () => {
    let calls = 0;
    await runPool([], 3, async () => {
      calls++;
    });
    expect(calls).toBe(0);
  });
});
