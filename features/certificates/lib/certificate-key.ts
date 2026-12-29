import type { ActionResult } from '@/lib/api/types';
import type { HeldKey } from '../types';

// Same limits as the API
export const MIN_KEY = 8;
export const MAX_KEY = 128;

// Why a new key can't be saved; null when it can
export const keyProblem = (key: string, repeated: string): string | null => {
  if ([...key].length < MIN_KEY || !key.trim()) return `La clave necesita ${MIN_KEY} caracteres o más.`;
  return key === repeated ? null : 'Las claves no coinciden.';
};

// Signs and, when the API says the certificate's key is missing or wrong, asks for it and tries again; null = cancelled.
// `held` keeps the key for the rest of the same run
export const signAskingKey = async <T>(attempt: (key?: string) => Promise<ActionResult<T>>, ask: (error: string | null) => Promise<string | null>, held: HeldKey = {}): Promise<ActionResult<T> | null> => {
  for (;;) {
    const result = await attempt(held.key);
    if (result.ok || (result.code !== 'certificate_key_required' && result.code !== 'certificate_key_invalid')) return result;
    const key = await ask(result.code === 'certificate_key_invalid' ? result.message : null);
    if (!key) return null;
    held.key = key;
  }
};
