import type { PageMode, Placement, StampPos } from '../types';

// Fractions with 4 decimals, as the agent and the API store them
const round4 = (n: number): number => parseFloat(n.toFixed(4));

// The clicked point (0,0 = default spot) and the chosen pages
export const manualPlacement = (stampPos: StampPos, pageMode: PageMode, selectedPages: number[]): Placement => ({
  stampX: round4(stampPos.x),
  stampY: round4(stampPos.y),
  pageMode,
  pages: pageMode === 'list' ? selectedPages : [],
});
