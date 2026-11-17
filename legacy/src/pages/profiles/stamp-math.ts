// stamp_x/stamp_y: page fractions of the stamp's TOP-LEFT, origin top-left (0,0 = default); rotation ignored.

export interface Size {
  w: number;
  h: number;
}

export interface Fraction {
  x: number;
  y: number;
}

export interface PdfRect {
  llx: number;
  lly: number;
  urx: number;
  ury: number;
}

/** A4 in points: sample page when no PDF is loaded. */
export const A4: Size = { w: 595.28, h: 841.89 };

/** Approximate stamp size in points. */
export const STAMP_SIZE: Record<"firma" | "visto_bueno", Size> = {
  firma: { w: 142.5, h: 40 },
  visto_bueno: { w: 85.8, h: 66.5 },
};

/** Agent's default position (see docs/api-websocket.md, sign_document). */
export const DEFAULT_POSITION: Record<"firma" | "visto_bueno", Fraction> = {
  firma: { x: 0.75, y: 0.02 },
  visto_bueno: { x: 0.01, y: 0.85 },
};

/** Minimum for an explicit position: exactly 0,0 means "default". */
export const MIN_FRACTION = 0.0001;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Rounds to 4 decimals (what the profile stores). */
export function roundFraction(v: number): number {
  return Math.round(v * 10000) / 10000;
}

export function isDefaultPosition(f: Fraction): boolean {
  return f.x === 0 && f.y === 0;
}

/** Fraction -> points from the top-left. */
export function fractionToPoints(f: Fraction, page: Size): { x: number; y: number } {
  return { x: f.x * page.w, y: f.y * page.h };
}

/** Points from the top-left -> fraction. */
export function pointsToFraction(p: { x: number; y: number }, page: Size): Fraction {
  return { x: p.x / page.w, y: p.y / page.h };
}

/** Stamp rectangle in PDF coordinates (origin bottom-left). */
export function toPdfRect(f: Fraction, page: Size, stamp: Size): PdfRect {
  const { x, y } = fractionToPoints(f, page);
  const ury = page.h - y;
  return { llx: x, lly: ury - stamp.h, urx: x + stamp.w, ury };
}

/** Keeps the stamp inside the page and off the "default" 0,0. */
export function clampStamp(f: Fraction, page: Size, stamp: Size): Fraction {
  const maxX = Math.max(MIN_FRACTION, 1 - stamp.w / page.w);
  const maxY = Math.max(MIN_FRACTION, 1 - stamp.h / page.h);
  return { x: roundFraction(clamp(f.x, MIN_FRACTION, maxX)), y: roundFraction(clamp(f.y, MIN_FRACTION, maxY)) };
}

/** Pixels on the rendered page -> fraction. */
export function pixelsToFraction(px: number, py: number, rendered: Size): Fraction {
  return { x: px / rendered.w, y: py / rendered.h };
}

/** Sets the top-left so the stamp is centered on the point (px). */
export function centeredAt(px: number, py: number, rendered: Size, page: Size, stamp: Size): Fraction {
  const scale = rendered.w / page.w;
  return clampStamp(pixelsToFraction(px - (stamp.w * scale) / 2, py - (stamp.h * scale) / 2, rendered), page, stamp);
}

/** Firma Perú positionx/positiony (integer points), assuming the same top-left origin as stamp_x/stamp_y. */
export function toFirmaPeruPosition(f: Fraction, page: Size): { positionx: number; positiony: number } {
  const { x, y } = fractionToPoints(f, page);
  return { positionx: Math.round(x), positiony: Math.round(y) };
}

export function fromFirmaPeruPosition(positionx: number, positiony: number, page: Size): Fraction {
  return { x: roundFraction(positionx / page.w), y: roundFraction(positiony / page.h) };
}
