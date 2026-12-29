import { describe, expect, it } from 'vitest';
import { LOGO_KINDS } from '@/features/systems/lib/logos';
import { A4 } from './stamp-math';
import { defaultStampPosition, fitLogo, stampPreview } from './stamp-preview';

const LOGO = { w: 275, h: 385 };

describe('stampPreview', () => {
  it('keeps the logo inside the box and its aspect ratio', () => {
    for (const { kind } of LOGO_KINDS) {
      const { w, h, logo } = stampPreview(kind, LOGO, true);
      expect(logo.w / logo.h).toBeCloseTo(LOGO.w / LOGO.h, 5);
      expect(logo.x + logo.w).toBeLessThanOrEqual(w);
      if (kind !== 'firma') expect(logo.y + logo.h).toBeLessThanOrEqual(h);
    }
  });
  it('labels only the firma stamp, which gets wider', () => {
    const texts = (label: boolean, kind: 'firma' | 'visto_bueno'): string[] => stampPreview(kind, LOGO, label).texts.map((t) => t.text);
    expect(texts(true, 'firma')).toEqual(expect.arrayContaining(['Firma', 'Digital']));
    expect(texts(false, 'firma')).not.toContain('Digital');
    expect(texts(true, 'visto_bueno')).toEqual(texts(false, 'visto_bueno'));
    expect(stampPreview('firma', LOGO, true).w).toBeGreaterThan(stampPreview('firma', LOGO, false).w);
  });
  it('shrinks a wide logo', () => {
    expect(fitLogo({ w: 1200, h: 400 }, 26, 40)).toEqual({ w: 40, h: 40 / 3 });
  });
  it('keeps the right edge of the default firma stamp when the label widens it', () => {
    const right = (label: boolean): number => {
      const { w, h } = stampPreview('firma', LOGO, label);
      return defaultStampPosition('firma', { w, h }, A4).x * A4.w + w;
    };
    expect(right(true)).toBeCloseTo(right(false), 5);
  });
});
