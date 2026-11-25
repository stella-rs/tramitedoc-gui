import { profileStampStyle } from '@/features/profiles/lib/stamp-style';
import type { GuideProfile, PageMode, Placement, StampPos } from '../types';

// Fractions with 4 decimals, as the agent and the API store them
const round4 = (n: number): number => parseFloat(n.toFixed(4));

// A profile places the stamp: its position (0 = default), pages, reason, cargo, place and style
export const profilePlacement = (p: GuideProfile): Placement => ({
  stampX: round4(p.stamp_x),
  stampY: round4(p.stamp_y),
  pageMode: p.page_mode,
  pages: p.page_mode === 'list' ? [...p.pages] : [],
  motivo: p.reason || undefined,
  cargo: p.cargo || undefined,
  lugar: p.lugar || undefined,
  stampStyle: profileStampStyle(p),
});

// Manual placement: the clicked point (0,0 = default spot) and the chosen pages
export const manualPlacement = (stampPos: StampPos, pageMode: PageMode, selectedPages: number[]): Placement => ({
  stampX: round4(stampPos.x),
  stampY: round4(stampPos.y),
  pageMode,
  pages: pageMode === 'list' ? selectedPages : [],
});
