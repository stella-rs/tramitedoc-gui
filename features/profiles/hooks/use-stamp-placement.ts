'use client';

import { useRef } from 'react';
import { DEFAULT_POSITION, STAMP_SIZE, centeredAt, clampStamp, isDefaultPosition, pixelsToFraction } from '../lib/stamp-math';
import type { Fraction, Size, UseStampPlacementResult } from '../types';

// Click or drag the stamp over a page rendered `width` px wide; positions are page fractions
export const useStampPlacement = (value: Fraction, onChange: (value: Fraction) => void, vistoBueno: boolean, page: Size, width: number): UseStampPlacementResult => {
  const dragOffset = useRef<{ dx: number; dy: number } | null>(null);
  const stamp = STAMP_SIZE[vistoBueno ? 'visto_bueno' : 'firma'];
  const rendered: Size = { w: width, h: width * (page.h / page.w) };
  const scale = width / page.w;
  const isDefault = isDefaultPosition(value);
  const shown = isDefault ? DEFAULT_POSITION[vistoBueno ? 'visto_bueno' : 'firma'] : value;

  const start = (px: number, py: number): void => {
    if (!width) return;
    const left = shown.x * rendered.w;
    const top = shown.y * rendered.h;
    const inside = !isDefault && px >= left && px <= left + stamp.w * scale && py >= top && py <= top + stamp.h * scale;
    if (inside) {
      dragOffset.current = { dx: px - left, dy: py - top };
    } else {
      onChange(centeredAt(px, py, rendered, page, stamp));
      dragOffset.current = { dx: (stamp.w * scale) / 2, dy: (stamp.h * scale) / 2 };
    }
  };

  const move = (px: number, py: number): void => {
    if (!dragOffset.current) return;
    onChange(clampStamp(pixelsToFraction(px - dragOffset.current.dx, py - dragOffset.current.dy, rendered), page, stamp));
  };

  const end = (): void => {
    dragOffset.current = null;
  };

  return { stamp, shown, isDefault, rendered, scale, start, move, end };
};
