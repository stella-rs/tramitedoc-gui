// Posición del sello: el agente y la API usan stamp_x / stamp_y como
// fracciones (0..1) de la página para la ESQUINA SUPERIOR IZQUIERDA del
// sello, con el origen arriba a la izquierda (y crece hacia abajo).
// 0,0 = posición por defecto del motor. PDF usa puntos (1/72") con origen
// abajo a la izquierda. No se considera la rotación de página.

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

/** A4 en puntos: página de muestra cuando no se cargó un PDF. */
export const A4: Size = { w: 595.28, h: 841.89 };

/** Tamaño aproximado del sello en puntos. */
export const STAMP_SIZE: Record<"firma" | "visto_bueno", Size> = {
  firma: { w: 142.5, h: 40 },
  visto_bueno: { w: 85.8, h: 66.5 },
};

/** Posición por defecto del agente (ver docs/api-websocket.md, sign_document). */
export const DEFAULT_POSITION: Record<"firma" | "visto_bueno", Fraction> = {
  firma: { x: 0.75, y: 0.02 },
  visto_bueno: { x: 0.01, y: 0.85 },
};

/** Mínimo para una posición explícita: 0,0 exacto significa "por defecto". */
export const MIN_FRACTION = 0.0001;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Redondeo a 4 decimales (lo que se guarda en el perfil). */
export function roundFraction(v: number): number {
  return Math.round(v * 10000) / 10000;
}

export function isDefaultPosition(f: Fraction): boolean {
  return f.x === 0 && f.y === 0;
}

/** Fracción → puntos desde arriba a la izquierda. */
export function fractionToPoints(f: Fraction, page: Size): { x: number; y: number } {
  return { x: f.x * page.w, y: f.y * page.h };
}

/** Puntos desde arriba a la izquierda → fracción. */
export function pointsToFraction(p: { x: number; y: number }, page: Size): Fraction {
  return { x: p.x / page.w, y: p.y / page.h };
}

/** Rectángulo del sello en coordenadas PDF (origen abajo a la izquierda). */
export function toPdfRect(f: Fraction, page: Size, stamp: Size): PdfRect {
  const { x, y } = fractionToPoints(f, page);
  const ury = page.h - y;
  return { llx: x, lly: ury - stamp.h, urx: x + stamp.w, ury };
}

/** Mantiene el sello dentro de la página y fuera del 0,0 "por defecto". */
export function clampStamp(f: Fraction, page: Size, stamp: Size): Fraction {
  const maxX = Math.max(MIN_FRACTION, 1 - stamp.w / page.w);
  const maxY = Math.max(MIN_FRACTION, 1 - stamp.h / page.h);
  return { x: roundFraction(clamp(f.x, MIN_FRACTION, maxX)), y: roundFraction(clamp(f.y, MIN_FRACTION, maxY)) };
}

/** Píxeles sobre la página renderizada → fracción. */
export function pixelsToFraction(px: number, py: number, rendered: Size): Fraction {
  return { x: px / rendered.w, y: py / rendered.h };
}

/** Coloca la esquina superior izquierda para que el sello quede centrado en el punto (px). */
export function centeredAt(px: number, py: number, rendered: Size, page: Size, stamp: Size): Fraction {
  const scale = rendered.w / page.w;
  return clampStamp(pixelsToFraction(px - (stamp.w * scale) / 2, py - (stamp.h * scale) / 2, rendered), page, stamp);
}

/**
 * positionx / positiony de Firma Perú (enteros, en puntos). Se asume el
 * mismo origen arriba a la izquierda que stamp_x / stamp_y.
 */
export function toFirmaPeruPosition(f: Fraction, page: Size): { positionx: number; positiony: number } {
  const { x, y } = fractionToPoints(f, page);
  return { positionx: Math.round(x), positiony: Math.round(y) };
}

export function fromFirmaPeruPosition(positionx: number, positiony: number, page: Size): Fraction {
  return { x: roundFraction(positionx / page.w), y: roundFraction(positiony / page.h) };
}
