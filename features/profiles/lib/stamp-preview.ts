import type { SystemLogoKind } from '@/features/systems/types';
import type { Fraction, Size, StampPreviewLayout, StampPreviewText, StampStyle } from '../types';
import { DEFAULT_POSITION, STAMP_SIZE } from './stamp-math';

// Sample stamps in points, with the sizes the engine draws (td-stamp: bounds.rs, label.rs and render/mod.rs)
const SIGNER = ['Firmado digitalmente por PEREZ', 'GOMEZ JUAN CARLOS FIR 12345678 hard', 'Motivo: Soy el autor del documento', 'Fecha: 28.12.2026 10:30:00 -0500'];
const SIGNER_VB = ['Firmado digitalmente por PEREZ', 'GOMEZ JUAN CARLOS FIR', '12345678 hard', 'Motivo: Doy V°B°', 'Fecha: 28.12.2026 10:30:00 -0500'];
const RECEIVER = ['Fecha: 28.12.2026 10:30:00 -0500', 'Por: PEREZ GOMEZ JUAN CARLOS FIR', '12345678 hard'];

// Size of the placeholder drawn without a logo (only its aspect ratio matters)
export const NO_LOGO: Size = { w: 25, h: 30 };

// Logo at `height` keeping its aspect ratio, at most `maxW` wide
export const fitLogo = (logo: Size, height: number, maxW: number): Size => {
  const w = (height * logo.w) / logo.h;
  return w > maxW ? { w: maxW, h: (maxW * logo.h) / logo.w } : { w, h: height };
};

const lines = (texts: string[], x: number, top: number, size: number, lead: number, over: Partial<StampPreviewText> = {}): StampPreviewText[] => texts.map((text, i) => ({ text, x, y: top + size * 0.85 + i * lead, size, ...over }));

const firma = (logo: Size, label: boolean): StampPreviewLayout => {
  const h = 32;
  const l = label ? fitLogo(logo, 26, 40) : { w: 25, h: (25 * logo.h) / logo.w };
  const logoBox = { x: 0, y: (h - l.h) / 2, ...l };
  if (!label) return { w: 142.5, h, logo: logoBox, bars: [], texts: lines(SIGNER, 27, 2, 6, 7) };
  const labelX = l.w + 6.9;
  const textX = labelX + 30;
  return { w: textX + 120, h, logo: logoBox, bars: [{ x: l.w + 3, y: 6, w: 0.9, h: 20 }], texts: [...lines(['Firma', 'Digital'], labelX, 7.5, 8.5, 9, { bold: true }), ...lines(SIGNER, textX, 2, 6, 7)] };
};

const membrete = (logo: Size): StampPreviewLayout => {
  const w = 300;
  const l = { w: 25, h: (25 * logo.h) / logo.w };
  const x = w - 126;
  return { w, h: 58, logo: { x, y: 3, ...l }, bars: [], texts: [...lines(SIGNER, x + 27, 3, 5, 6), ...lines(['Lima, 28 de diciembre del 2026'], 2, 21, 10, 14), ...lines(['OFICIO N° 000123-2026'], 2, 38, 12, 14, { bold: true })] };
};

// What each stamp looks like with this logo; `label` («| Firma Digital») only changes the firma one
export const stampPreview = (kind: SystemLogoKind, logo: Size, label: boolean): StampPreviewLayout => {
  if (kind === 'firma') return firma(logo, label);
  if (kind === 'membrete') return membrete(logo);
  if (kind === 'solo_logo') {
    const l = fitLogo(logo, 40, 160);
    return { ...l, logo: { x: 0, y: 0, ...l }, bars: [], texts: [] };
  }
  const w = kind === 'visto_bueno' ? 85.8 : 92;
  const l = fitLogo(logo, 30, kind === 'visto_bueno' ? w : 120);
  const logoBox = { x: (w - l.w) / 2, y: 0, ...l };
  if (kind === 'visto_bueno') return { w, h: 62, logo: logoBox, bars: [], texts: lines(SIGNER_VB, 0, 32, 5, 6) };
  return { w, h: 62, logo: logoBox, bars: [], texts: [...lines(['RECIBIDO'], w / 2, 32, 9, 9, { bold: true, centered: true }), ...lines(RECEIVER, w / 2, 43, 5, 6, { centered: true })] };
};

// Where the engine puts a stamp without a position (bounds.rs): the labelled firma one keeps its right edge and grows to the left
export const defaultStampPosition = (style: StampStyle, stamp: Size, page: Size): Fraction => {
  if (style === 'visto_bueno') return DEFAULT_POSITION.visto_bueno;
  const { x, y } = DEFAULT_POSITION.firma;
  return style === 'firma' ? { x: Math.max(0, x + (STAMP_SIZE.firma.w - stamp.w) / page.w), y } : { x, y };
};
