import type { Fraction, PdfRect, Size, StampKind } from '../types';

// Stamp position: the agent and the API take stamp_x / stamp_y as page fractions (0..1) of the stamp's TOP-LEFT
// corner, origin at the top-left (y grows downwards); 0,0 = the engine's default. PDF uses points (1/72") with a
// bottom-left origin. Page rotation is not considered.

// A4 in points: sample page when no PDF was loaded
export const A4: Size = { w: 595.28, h: 841.89 };

// Approximate stamp size in points
export const STAMP_SIZE: Record<StampKind, Size> = {
  firma: { w: 142.5, h: 40 },
  visto_bueno: { w: 85.8, h: 66.5 },
};

// The agent's default position (docs/api-websocket.md, sign_document)
export const DEFAULT_POSITION: Record<StampKind, Fraction> = {
  firma: { x: 0.75, y: 0.02 },
  visto_bueno: { x: 0.01, y: 0.85 },
};

// Minimum for an explicit position: exactly 0,0 means "default"
export const MIN_FRACTION = 0.0001;

const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

// Rounded to 4 decimals (what the profile stores)
export const roundFraction = (v: number): number => Math.round(v * 10000) / 10000;

export const isDefaultPosition = (f: Fraction): boolean => f.x === 0 && f.y === 0;

// Fraction → points from the top-left
export const fractionToPoints = (f: Fraction, page: Size): { x: number; y: number } => ({ x: f.x * page.w, y: f.y * page.h });

// Points from the top-left → fraction
export const pointsToFraction = (p: { x: number; y: number }, page: Size): Fraction => ({ x: p.x / page.w, y: p.y / page.h });

// Stamp rectangle in PDF coordinates (bottom-left origin)
export const toPdfRect = (f: Fraction, page: Size, stamp: Size): PdfRect => {
  const { x, y } = fractionToPoints(f, page);
  const ury = page.h - y;
  return { llx: x, lly: ury - stamp.h, urx: x + stamp.w, ury };
};

// Keeps the stamp inside the page and away from the 0,0 "default"
export const clampStamp = (f: Fraction, page: Size, stamp: Size): Fraction => {
  const maxX = Math.max(MIN_FRACTION, 1 - stamp.w / page.w);
  const maxY = Math.max(MIN_FRACTION, 1 - stamp.h / page.h);
  return { x: roundFraction(clamp(f.x, MIN_FRACTION, maxX)), y: roundFraction(clamp(f.y, MIN_FRACTION, maxY)) };
};

// Pixels on the rendered page → fraction
export const pixelsToFraction = (px: number, py: number, rendered: Size): Fraction => ({ x: px / rendered.w, y: py / rendered.h });

// Top-left corner that centers the stamp on the point (px)
export const centeredAt = (px: number, py: number, rendered: Size, page: Size, stamp: Size): Fraction => {
  const scale = rendered.w / page.w;
  return clampStamp(pixelsToFraction(px - (stamp.w * scale) / 2, py - (stamp.h * scale) / 2, rendered), page, stamp);
};

// Firma Perú positionx / positiony (integer points), assuming the same top-left origin as stamp_x / stamp_y
export const toFirmaPeruPosition = (f: Fraction, page: Size): { positionx: number; positiony: number } => {
  const { x, y } = fractionToPoints(f, page);
  return { positionx: Math.round(x), positiony: Math.round(y) };
};

export const fromFirmaPeruPosition = (positionx: number, positiony: number, page: Size): Fraction => ({ x: roundFraction(positionx / page.w), y: roundFraction(positiony / page.h) });
