import { describe, expect, it } from 'vitest';
import type { SystemLogo, SystemLogoKind } from '../types';
import { countLogos, logoCountHint, isPng, LOGO_KINDS, LOGO_ORIGIN_LABELS, logoImageKey, logoKindInfo, logoSrc, MAX_LOGO_BYTES, pngDimensions, resolveLogo, validateLogoFile } from './logos';

// Minimal PNG header: signature + IHDR with the given size, padded to `total` bytes
const png = (width: number, height: number, total = 33): Uint8Array => {
  const bytes = new Uint8Array(Math.max(total, 33));
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
};

describe('LOGO_KINDS', () => {
  it('lists the five kinds in display order with their labels', () => {
    expect(LOGO_KINDS.map((k) => k.kind)).toEqual(['firma', 'visto_bueno', 'solo_logo', 'recibido', 'membrete']);
    expect(LOGO_KINDS.map((k) => k.label)).toEqual(['Firma digital', 'Visto bueno', 'Solo logo', 'Recibido', 'Membrete']);
    expect(LOGO_KINDS.every((k) => k.usage.length > 0)).toBe(true);
    expect(logoKindInfo('recibido').label).toBe('Recibido');
  });
});

describe('isPng / pngDimensions', () => {
  it('reads the size of a PNG', () => {
    expect(isPng(png(300, 120))).toBe(true);
    expect(pngDimensions(png(300, 120))).toEqual({ width: 300, height: 120 });
  });

  it('rejects other formats', () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0]);
    expect(isPng(jpeg)).toBe(false);
    expect(pngDimensions(jpeg)).toBeNull();
    expect(pngDimensions(png(1, 1).slice(0, 12))).toBeNull();
  });
});

describe('validateLogoFile', () => {
  it('accepts a PNG within the limits', () => {
    expect(validateLogoFile('logo.PNG', png(2000, 400))).toBeNull();
  });

  it('rejects a non-PNG by name or content', () => {
    expect(validateLogoFile('logo.jpg', png(10, 10))).toMatch(/PNG/);
    expect(validateLogoFile('logo.png', new Uint8Array([1, 2, 3]))).toMatch(/PNG/);
  });

  it('rejects files over 512 KB and images over 2000 px', () => {
    expect(validateLogoFile('logo.png', png(10, 10, MAX_LOGO_BYTES + 1))).toMatch(/512 KB/);
    expect(validateLogoFile('logo.png', png(10, 10, MAX_LOGO_BYTES))).toBeNull();
    expect(validateLogoFile('logo.png', png(2001, 10))).toMatch(/2000 px/);
  });

  it('rejects a PNG without IHDR', () => {
    const bad = png(10, 10);
    bad[12] = 0x41;
    expect(validateLogoFile('logo.png', bad)).toMatch(/dañado/);
  });
});

describe('helpers', () => {
  it('builds the image source and cache key', () => {
    expect(logoSrc('iVBO')).toBe('data:image/png;base64,iVBO');
    expect(logoImageKey({ kind: 'firma', sha256: 'abc' })).toBe('firma:abc');
  });

  it('counts only known kinds, once each', () => {
    expect(countLogos([{ kind: 'firma' }, { kind: 'membrete' }, { kind: 'otro' as never }])).toBe(2);
  });
});

describe('logoCountHint', () => {
  it('describes how many logos are missing', () => {
    expect(logoCountHint(null)).toBe('Sin datos de la API');
    expect(logoCountHint(0)).toBe('Aún no hay logos');
    expect(logoCountHint(3)).toBe('Faltan 2');
    expect(logoCountHint(5)).toBe('Todos configurados');
  });
});

const meta = (kind: SystemLogoKind, sha256: string): SystemLogo => ({ kind, sha256, content_type: 'image/png', size_bytes: 10, width: 1, height: 1, updated_at: '2026-01-01T00:00:00Z' });

describe('resolveLogo', () => {
  const own = [meta('firma', 'sys')];
  const entity = [meta('firma', 'ent'), meta('recibido', 'ent-r')];

  it('prefers the system logo over the entity one', () => {
    expect(resolveLogo('firma', own, entity)).toEqual({ logo: own[0], origin: 'own' });
  });

  it('inherits the entity logo when the system has none', () => {
    expect(resolveLogo('recibido', own, entity)).toEqual({ logo: entity[1], origin: 'inherited' });
  });

  it('falls back to the default when neither has one', () => {
    expect(resolveLogo('membrete', own, entity)).toEqual({ logo: null, origin: 'none' });
    expect(LOGO_ORIGIN_LABELS[resolveLogo('membrete', [], []).origin]).toBe('Logo por defecto');
  });

  it('counts inherited kinds once with the own ones', () => {
    expect(countLogos([...own, ...entity])).toBe(2);
  });
});
