import { describe, expect, it } from 'vitest';
import { manualPlacement } from './sign-placement';

describe('manualPlacement', () => {
  it('uses the clicked point and the chosen pages, dropping them outside list mode', () => {
    expect(manualPlacement({ x: 0.123456, y: 0.9 }, 'list', [2])).toEqual({ stampX: 0.1235, stampY: 0.9, pageMode: 'list', pages: [2] });
    expect(manualPlacement({ x: 0, y: 0 }, 'first', [2]).pages).toEqual([]);
  });
});
