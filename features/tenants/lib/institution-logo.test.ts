import { describe, expect, it } from 'vitest';
import { LOGO_KINDS } from '@/features/systems/lib/logos';
import type { SystemLogo, SystemLogoKind } from '@/features/systems/types';
import { institutionLogo, institutionLogoSummary } from './institution-logo';

const logo = (kind: SystemLogoKind, sha256: string): SystemLogo => ({ kind, sha256, content_type: 'image/png', size_bytes: 1, width: 1, height: 1, updated_at: '' });
const all = (sha: string): SystemLogo[] => LOGO_KINDS.map((k) => logo(k.kind, sha));

describe('institutionLogo', () => {
  it('is uniform only when every stamp has the same image', () => {
    expect(institutionLogo(all('a'))).toMatchObject({ logo: { kind: 'firma' }, uniform: true });
    expect(institutionLogo(all('a').slice(0, 4)).uniform).toBe(false);
    expect(institutionLogo([...all('a').slice(0, 4), logo('membrete', 'b')]).uniform).toBe(false);
  });
  it('takes the firma logo, else the first', () => {
    expect(institutionLogo([logo('visto_bueno', 'v'), logo('firma', 'f')]).logo?.sha256).toBe('f');
    expect(institutionLogo([logo('membrete', 'm')]).logo?.sha256).toBe('m');
    expect(institutionLogo([])).toEqual({ logo: null, uniform: false });
  });
  it('summarizes the state', () => {
    expect(institutionLogoSummary(null).value).toBe('—');
    expect(institutionLogoSummary(institutionLogo([])).value).toBe('Sin logo');
    expect(institutionLogoSummary(institutionLogo(all('a'))).value).toBe('Configurado');
    expect(institutionLogoSummary(institutionLogo([logo('firma', 'f')])).value).toBe('Distintos');
  });
});
