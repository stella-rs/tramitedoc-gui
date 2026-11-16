import { describe, expect, it } from 'vitest';
import {
  A4,
  MIN_FRACTION,
  STAMP_SIZE,
  centeredAt,
  clampStamp,
  fractionToPoints,
  fromFirmaPeruPosition,
  isDefaultPosition,
  pixelsToFraction,
  pointsToFraction,
  roundFraction,
  toFirmaPeruPosition,
  toPdfRect,
} from './stamp-math';

const LETTER = { w: 612, h: 792 };

describe('fraction <-> points', () => {
  it('converts fractions to top-left points', () => {
    expect(fractionToPoints({ x: 0.5, y: 0.25 }, LETTER)).toEqual({ x: 306, y: 198 });
  });

  it('round-trips', () => {
    const f = { x: 0.1234, y: 0.8765 };
    const back = pointsToFraction(fractionToPoints(f, A4), A4);
    expect(back.x).toBeCloseTo(f.x, 10);
    expect(back.y).toBeCloseTo(f.y, 10);
  });

  it('builds the PDF rect with a bottom-left origin', () => {
    const rect = toPdfRect({ x: 0.5, y: 0.25 }, LETTER, STAMP_SIZE.firma);
    expect(rect).toEqual({ llx: 306, lly: 792 - 198 - 40, urx: 306 + 142.5, ury: 792 - 198 });
  });
});

describe('clampStamp', () => {
  it('keeps the stamp inside the page', () => {
    const f = clampStamp({ x: 0.99, y: 1.2 }, A4, STAMP_SIZE.firma);
    expect(f.x).toBeCloseTo(1 - 142.5 / A4.w, 3);
    expect(f.y).toBeCloseTo(1 - 40 / A4.h, 3);
    expect(f.x * A4.w + STAMP_SIZE.firma.w).toBeLessThanOrEqual(A4.w + 0.1);
  });

  it('never returns the 0,0 default for an explicit placement', () => {
    const f = clampStamp({ x: -1, y: 0 }, A4, STAMP_SIZE.visto_bueno);
    expect(f).toEqual({ x: MIN_FRACTION, y: MIN_FRACTION });
    expect(isDefaultPosition(f)).toBe(false);
  });

  it('rounds to 4 decimals', () => {
    expect(roundFraction(0.123456)).toBe(0.1235);
    expect(clampStamp({ x: 0.333333, y: 0.5 }, A4, STAMP_SIZE.firma).x).toBe(0.3333);
  });
});

describe('pixels', () => {
  it('converts pixels on the rendered page to fractions', () => {
    expect(pixelsToFraction(150, 200, { w: 600, h: 800 })).toEqual({ x: 0.25, y: 0.25 });
  });

  it('centers the stamp on the clicked point', () => {
    // Rendered at 2x scale: 1224x1584 px for a 612x792 pt page.
    const rendered = { w: 1224, h: 1584 };
    const f = centeredAt(612, 792, rendered, LETTER, STAMP_SIZE.firma);
    const pts = fractionToPoints(f, LETTER);
    expect(pts.x + STAMP_SIZE.firma.w / 2).toBeCloseTo(306, 0);
    expect(pts.y + STAMP_SIZE.firma.h / 2).toBeCloseTo(396, 0);
  });
});

describe('Firma Perú positionx/positiony', () => {
  it('maps fractions to integer points and back', () => {
    expect(toFirmaPeruPosition({ x: 0.5, y: 0.25 }, LETTER)).toEqual({ positionx: 306, positiony: 198 });
    expect(fromFirmaPeruPosition(306, 198, LETTER)).toEqual({ x: 0.5, y: 0.25 });
  });
});
