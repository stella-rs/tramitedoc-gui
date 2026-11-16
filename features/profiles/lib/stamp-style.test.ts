import { describe, expect, it } from 'vitest';
import { emptyProfile, normalizeProfile, toProfileInput } from './profile-validation';
import { isStampStyle, profileStampStyle, STAMP_STYLE_LABELS, STAMP_STYLES, stampKindOf } from './stamp-style';

describe('profileStampStyle', () => {
  it('uses stamp_style when the API sends it', () => {
    expect(profileStampStyle({ stamp_style: 'recibido', visto_bueno: false })).toBe('recibido');
    expect(profileStampStyle({ stamp_style: 'solo_logo' })).toBe('solo_logo');
  });

  it('derives it from visto_bueno on an older API or an unknown value', () => {
    expect(profileStampStyle({ visto_bueno: true })).toBe('visto_bueno');
    expect(profileStampStyle({ visto_bueno: false })).toBe('firma');
    expect(profileStampStyle({})).toBe('firma');
    expect(profileStampStyle({ stamp_style: 'otro' as never, visto_bueno: true })).toBe('visto_bueno');
  });
});

describe('stamp style labels', () => {
  it('has a Spanish label for every style, in display order', () => {
    expect(STAMP_STYLES).toEqual(['firma', 'visto_bueno', 'solo_logo', 'recibido']);
    expect(STAMP_STYLES.map((s) => STAMP_STYLE_LABELS[s])).toEqual(['Firma digital', 'Visto bueno', 'Solo logo', 'Recibido']);
    expect(isStampStyle('membrete')).toBe(false);
  });

  it('maps every style to a stamp geometry', () => {
    expect(stampKindOf('visto_bueno')).toBe('visto_bueno');
    expect(stampKindOf('recibido')).toBe('firma');
  });
});

describe('profile form and stamp_style', () => {
  it('starts as firma and keeps visto_bueno in sync when saving', () => {
    expect(emptyProfile(null).stamp_style).toBe('firma');
    expect(normalizeProfile({ ...emptyProfile(null), stamp_style: 'visto_bueno' }).visto_bueno).toBe(true);
    expect(normalizeProfile({ ...emptyProfile(null), stamp_style: 'recibido', visto_bueno: true }).visto_bueno).toBe(false);
  });

  it('reads an older profile without stamp_style', () => {
    const stored = { ...emptyProfile(null), id: 'p1', created_at: '', updated_at: '', visto_bueno: true, stamp_style: undefined };
    expect(toProfileInput(stored).stamp_style).toBe('visto_bueno');
  });
});
