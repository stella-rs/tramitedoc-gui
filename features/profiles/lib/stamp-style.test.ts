import { describe, expect, it } from 'vitest';
import { STAMP_STYLE_LABELS, STAMP_STYLES } from './stamp-style';

describe('stamp style labels', () => {
  it('has a Spanish label for every style, in display order', () => {
    expect(STAMP_STYLES).toEqual(['firma', 'visto_bueno', 'solo_logo', 'recibido']);
    expect(STAMP_STYLES.map((s) => STAMP_STYLE_LABELS[s])).toEqual(['Firma digital', 'Visto bueno', 'Solo logo', 'Recibido']);
  });
});
