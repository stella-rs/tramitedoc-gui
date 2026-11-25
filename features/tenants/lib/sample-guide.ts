import { isStampStyle, STAMP_STYLE_LABELS, STAMP_STYLES } from '@/features/profiles/lib/stamp-style';
import type { StampStyle } from '@/features/profiles/types';
import type { ApiKey, SystemProfile } from '@/features/systems/types';
import type { GuideOptionGroup, GuideValue, TenantSample } from '../types';

export const NO_GUIDE_LABEL = 'Sin guía';

// Select value of a sample's linked guide
export const guideValue = (s: Pick<TenantSample, 'profile_id' | 'stamp_style'>): GuideValue => (s.profile_id ? `profile:${s.profile_id}` : s.stamp_style ? `style:${s.stamp_style}` : '');

// The guide a select value names: a profile, a stamp style, or nothing
export const parseGuide = (value: GuideValue): { profile_id: string | null; stamp_style: StampStyle | null } => {
  if (value.startsWith('profile:') && value.length > 8) return { profile_id: value.slice(8), stamp_style: null };
  const style = value.startsWith('style:') ? value.slice(6) : '';
  return { profile_id: null, stamp_style: isStampStyle(style) ? style : null };
};

// Profiles a sample of the entity may link: global ones and those of its SGD credentials (the API rejects any other)
export const guideProfiles = (profiles: SystemProfile[], systems: Pick<ApiKey, 'id'>[]): SystemProfile[] => {
  const ids = new Set(systems.map((k) => k.id));
  return profiles.filter((p) => p.key_id === null || ids.has(p.key_id));
};

// Guide select groups: global profiles, each system's profiles, then the stamp styles without profile
export const guideGroups = (profiles: SystemProfile[], systems: Pick<ApiKey, 'id' | 'name'>[]): GuideOptionGroup[] => {
  const usable = guideProfiles(profiles, systems);
  const byName = (a: SystemProfile, b: SystemProfile): number => a.name.localeCompare(b.name);
  const option = (p: SystemProfile): { value: GuideValue; label: string } => ({ value: `profile:${p.id}`, label: p.name });
  return [
    {
      label: 'Perfiles globales',
      options: usable
        .filter((p) => p.key_id === null)
        .sort(byName)
        .map(option),
    },
    ...[...systems]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((k) => ({
        label: `Perfiles de ${k.name}`,
        options: usable
          .filter((p) => p.key_id === k.id)
          .sort(byName)
          .map(option),
      })),
    { label: 'Tipo de sello sin perfil', options: STAMP_STYLES.map((s) => ({ value: `style:${s}`, label: `Sello: ${STAMP_STYLE_LABELS[s]}` })) },
  ].filter((g) => g.options.length > 0);
};

// What a sample is signed with, in words: the profile's name (and its system), the stamp style, or none
export const guideLabel = (s: Pick<TenantSample, 'profile_id' | 'stamp_style'>, profiles: SystemProfile[], systems: Pick<ApiKey, 'id' | 'name'>[]): string => {
  if (s.profile_id) {
    const profile = profiles.find((p) => p.id === s.profile_id);
    if (!profile) return 'Perfil no disponible';
    const owner = profile.key_id ? systems.find((k) => k.id === profile.key_id)?.name : null;
    return `Perfil: ${profile.name}${profile.key_id ? ` (${owner ?? 'otra entidad'})` : ' (global)'}`;
  }
  return s.stamp_style ? `Sello: ${STAMP_STYLE_LABELS[s.stamp_style]}` : NO_GUIDE_LABEL;
};
