import { describe, expect, it } from 'vitest';
import type { SigningProfile } from '../types';
import { emptyProfile } from './profile-validation';
import { stampBox } from './stamp-box';

const profile = (patch: Partial<SigningProfile>): SigningProfile => ({ ...emptyProfile(null), id: 'p', created_at: '', updated_at: '', ...patch });

describe('stamp box', () => {
  it('uses the profile position', () => {
    const b = stampBox(profile({ stamp_x: 0.7, stamp_y: 0.4 }));
    expect([b.x, b.y, b.isDefault]).toEqual([0.7, 0.4, false]);
    expect(b.w).toBeCloseTo(142.5 / 595.28, 4);
  });
  it('falls back to the default corner of each kind', () => {
    expect(stampBox(profile({})).x).toBe(0.75);
    const vb = stampBox(profile({ stamp_style: 'visto_bueno', visto_bueno: true }));
    expect([vb.x, vb.y, vb.isDefault]).toEqual([0.01, 0.85, true]);
  });
});
