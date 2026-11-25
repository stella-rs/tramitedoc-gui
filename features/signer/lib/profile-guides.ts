import type { GuideProfile, ProfileGuideOption } from '../types';

// Profiles to place the stamp with: globals first, then each entity's SGD, each by name
export const profileGuideOptions = (profiles: Pick<GuideProfile, 'id' | 'key_id' | 'name'>[], ownerLabel: (keyId: string) => string): ProfileGuideOption[] =>
  profiles
    .map((p) => ({ id: p.id, global: p.key_id === null, owner: p.key_id ? ownerLabel(p.key_id) : 'Global', name: p.name }))
    .sort((a, b) => Number(b.global) - Number(a.global) || a.owner.localeCompare(b.owner) || a.name.localeCompare(b.name))
    .map(({ id, global, owner, name }) => ({ id, global, label: `${name} · ${owner}` }));
