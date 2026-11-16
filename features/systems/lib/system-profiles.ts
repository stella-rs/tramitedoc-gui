import { PAGE_MODE_LABELS } from '@/features/profiles/lib/profile-options';
import { profileStampStyle, STAMP_STYLE_LABELS } from '@/features/profiles/lib/stamp-style';
import type { SystemProfile, SystemProfileRow } from '../types';
import { profilesForSystem } from './test-runs';

// Level, pages and cargo of a profile, the ones the API sent
const profileDetail = (p: SystemProfile): string =>
  [p.signature_level && `Nivel ${p.signature_level}`, p.page_mode && (p.page_mode === 'list' && p.pages?.length ? `Páginas ${p.pages.join(', ')}` : PAGE_MODE_LABELS[p.page_mode]), p.cargo].filter(Boolean).join(' · ');

// The profiles a system can sign with (its own first, then the global ones), ready for the Perfiles tab
export const systemProfileRows = (profiles: SystemProfile[], keyId: string): SystemProfileRow[] =>
  profilesForSystem(profiles, keyId).map((profile) => ({
    profile,
    scope: profile.key_id ? 'propio' : 'global',
    stampLabel: STAMP_STYLE_LABELS[profileStampStyle(profile)],
    detail: profileDetail(profile),
  }));

// How many of the rows are the system's own and how many are global
export const countByScope = (rows: Pick<SystemProfileRow, 'scope'>[]): Record<SystemProfileRow['scope'], number> => ({ propio: rows.filter((r) => r.scope === 'propio').length, global: rows.filter((r) => r.scope === 'global').length });
