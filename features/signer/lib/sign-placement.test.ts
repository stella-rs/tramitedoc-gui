import { describe, expect, it } from 'vitest';
import type { GuideProfile } from '../types';
import { manualPlacement, profilePlacement } from './sign-placement';

const profile: GuideProfile = { id: 'p1', key_id: null, name: 'SGD · Oficio', stamp_x: 0.512345, stamp_y: 0.4, page_mode: 'list', pages: [1, 3], reason: 'Soy el autor', cargo: 'Gerente', lugar: '', visto_bueno: false, stamp_style: 'firma' };

describe('placement', () => {
  it('takes position, pages, reason, cargo and style from the profile', () => {
    expect(profilePlacement(profile)).toEqual({ stampX: 0.5123, stampY: 0.4, pageMode: 'list', pages: [1, 3], motivo: 'Soy el autor', cargo: 'Gerente', lugar: undefined, stampStyle: 'firma' });
  });

  it('derives the style of an older profile from visto_bueno and drops pages outside list mode', () => {
    const vb = profilePlacement({ ...profile, stamp_style: undefined, visto_bueno: true, page_mode: 'all' });
    expect(vb.stampStyle).toBe('visto_bueno');
    expect(vb.pages).toEqual([]);
  });

  it('uses the clicked point and the chosen pages when there is no profile', () => {
    expect(manualPlacement({ x: 0.123456, y: 0.9 }, 'list', [2])).toEqual({ stampX: 0.1235, stampY: 0.9, pageMode: 'list', pages: [2] });
    expect(manualPlacement({ x: 0, y: 0 }, 'first', [2]).pages).toEqual([]);
  });
});
