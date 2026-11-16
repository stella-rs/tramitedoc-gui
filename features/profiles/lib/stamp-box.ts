import type { SigningProfile, StampBox } from '../types';
import { A4, DEFAULT_POSITION, STAMP_SIZE } from './stamp-math';
import { profileStampStyle, stampKindOf } from './stamp-style';

// Where the stamp lands on an A4 page, as page fractions (top-left origin): the profile's position, or the engine's default
export const stampBox = (p: SigningProfile): StampBox => {
  const kind = stampKindOf(profileStampStyle(p));
  const isDefault = p.stamp_x === 0 && p.stamp_y === 0;
  const at = isDefault ? DEFAULT_POSITION[kind] : { x: p.stamp_x, y: p.stamp_y };
  return { x: at.x, y: at.y, w: STAMP_SIZE[kind].w / A4.w, h: STAMP_SIZE[kind].h / A4.h, isDefault };
};
