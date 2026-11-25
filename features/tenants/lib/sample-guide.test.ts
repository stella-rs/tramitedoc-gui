import { describe, expect, it } from 'vitest';
import type { SystemProfile } from '@/features/systems/types';
import { guideGroups, guideLabel, guideProfiles, guideValue, parseGuide } from './sample-guide';

const systems = [
  { id: 'k1', name: 'SGD' },
  { id: 'k2', name: 'Mesa de partes' },
];
const profiles: SystemProfile[] = [
  { id: 'g1', key_id: null, name: 'Global B' },
  { id: 'g0', key_id: null, name: 'Global A' },
  { id: 'p1', key_id: 'k1', name: 'SGD · Oficio' },
  { id: 'x1', key_id: 'other', name: 'De otra entidad' },
];

describe('guide value', () => {
  it('round-trips profile, style and none', () => {
    expect(parseGuide(guideValue({ profile_id: 'p1', stamp_style: null }))).toEqual({ profile_id: 'p1', stamp_style: null });
    expect(parseGuide(guideValue({ profile_id: null, stamp_style: 'recibido' }))).toEqual({ profile_id: null, stamp_style: 'recibido' });
    expect(parseGuide(guideValue({ profile_id: null, stamp_style: null }))).toEqual({ profile_id: null, stamp_style: null });
  });

  it('ignores an unknown style', () => {
    expect(parseGuide('style:otro')).toEqual({ profile_id: null, stamp_style: null });
  });
});

describe('guideProfiles / guideGroups', () => {
  it('keeps only global profiles and those of the entity systems', () => {
    expect(guideProfiles(profiles, systems).map((p) => p.id)).toEqual(['g1', 'g0', 'p1']);
  });

  it('groups globals, each system with profiles, then the stamp styles', () => {
    const groups = guideGroups(profiles, systems);
    expect(groups.map((g) => g.label)).toEqual(['Perfiles globales', 'Perfiles de SGD', 'Tipo de sello sin perfil']);
    expect(groups[0].options.map((o) => o.label)).toEqual(['Global A', 'Global B']);
    expect(groups[2].options[0]).toEqual({ value: 'style:firma', label: 'Sello: Firma digital' });
  });
});

describe('guideLabel', () => {
  it('names the profile with its owner, the style, or none', () => {
    expect(guideLabel({ profile_id: 'p1', stamp_style: null }, profiles, systems)).toBe('Perfil: SGD · Oficio (SGD)');
    expect(guideLabel({ profile_id: 'g0', stamp_style: null }, profiles, systems)).toBe('Perfil: Global A (global)');
    expect(guideLabel({ profile_id: null, stamp_style: 'visto_bueno' }, profiles, systems)).toBe('Sello: Visto bueno');
    expect(guideLabel({ profile_id: null, stamp_style: null }, profiles, systems)).toBe('Sin guía');
    expect(guideLabel({ profile_id: 'gone', stamp_style: null }, profiles, systems)).toBe('Perfil no disponible');
  });
});
