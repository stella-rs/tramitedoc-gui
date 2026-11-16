import { describe, expect, it } from 'vitest';
import { validateProfile } from './profile-validation';
import { besideBlock, missingPresets, sampleTemplateFor, SGD_PRESETS } from './sgd-presets';
import { A4, STAMP_SIZE } from './stamp-math';

describe('SGD presets', () => {
  it('puts the stamp right of the block, inside the page', () => {
    const { stamp_x, stamp_y } = besideBlock(425, 563);
    expect(stamp_x * A4.w).toBeCloseTo(433, 0);
    expect(stamp_y * A4.h).toBeCloseTo(563, 0);
    expect(stamp_x * A4.w + STAMP_SIZE.firma.w).toBeLessThanOrEqual(A4.w);
  });
  it('builds valid profiles for the chosen system', () => {
    expect(SGD_PRESETS).toHaveLength(11);
    for (const preset of SGD_PRESETS) {
      const input = preset.build('key-1');
      expect(input.key_id).toBe('key-1');
      expect(validateProfile(input)).toEqual({});
    }
    const vb = SGD_PRESETS.find((p) => p.id === 'sgd-visto-bueno')!.build(null);
    expect([vb.stamp_style, vb.visto_bueno, vb.page_mode]).toEqual(['visto_bueno', true, 'all']);
  });
  it('skips presets the owner already has', () => {
    const existing = [
      { name: 'SGD · Oficio', key_id: 'key-1' },
      { name: 'SGD · Carta', key_id: 'other' },
    ];
    const ids = missingPresets(SGD_PRESETS, existing, 'key-1').map((p) => p.id);
    expect(ids).not.toContain('sgd-oficio');
    expect(ids).toContain('sgd-carta');
  });
  it('finds the template of an SGD profile', () => {
    expect(sampleTemplateFor('SGD · Oficio múltiple')).toBe('sgd-oficio-multiple');
    expect(sampleTemplateFor(' sgd · recibido ')).toBe('sgd-oficio');
    expect(sampleTemplateFor('Mi perfil')).toBeNull();
  });
});
