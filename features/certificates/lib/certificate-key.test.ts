import { describe, expect, it, vi } from 'vitest';
import type { ActionResult } from '@/lib/api/types';
import { keyProblem, signAskingKey } from './certificate-key';

const refused = (code: string, message = code): ActionResult<string> => ({ ok: false, status: 403, message, code });
const RIGHT = 'clave-larga';
// Signs only with the right key, like the API
const api = async (key?: string): Promise<ActionResult<string>> => (key === RIGHT ? { ok: true, data: 'pdf' } : refused(key ? 'certificate_key_invalid' : 'certificate_key_required', 'quedan 4 intentos'));

describe('keyProblem', () => {
  it('needs 8 characters, not only spaces, typed twice', () => {
    expect(keyProblem('corta', 'corta')).toContain('8 caracteres');
    expect(keyProblem('         ', '         ')).toContain('8 caracteres');
    expect(keyProblem(RIGHT, 'otra-clave')).toBe('Las claves no coinciden.');
    expect(keyProblem(RIGHT, RIGHT)).toBeNull();
  });
});

describe('signAskingKey', () => {
  it('asks until the key is right, showing why the last one failed', async () => {
    const ask = vi.fn().mockResolvedValueOnce('equivocada').mockResolvedValueOnce(RIGHT);
    await expect(signAskingKey(api, ask)).resolves.toEqual({ ok: true, data: 'pdf' });
    expect(ask.mock.calls).toEqual([[null], ['quedan 4 intentos']]);
  });

  it('asks once per run', async () => {
    const ask = vi.fn().mockResolvedValue(RIGHT);
    const held = {};
    await signAskingKey(api, ask, held);
    await signAskingKey(api, ask, held);
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it('gives null when cancelled and does not ask on other failures', async () => {
    await expect(signAskingKey(api, async () => null)).resolves.toBeNull();
    const ask = vi.fn();
    const locked = refused('certificate_key_locked');
    await expect(signAskingKey(async () => locked, ask)).resolves.toBe(locked);
    expect(ask).not.toHaveBeenCalled();
  });
});
