import type { Certificate, SignRequest } from '@/features/agent/types';
import { VISTO_BUENO_MOTIVO } from './signer-options';
import type { SignChoices, SignRequestContext } from '../types';
import { profilePlacement } from './sign-placement';

// First valid (not expired) certificate, or the user's pick when it is still available
export const effectiveCertificateId = (certificates: Certificate[], selectedId: string, now: Date = new Date()): string => {
  const valid = certificates.filter((c) => c.is_valid && new Date(c.not_after) >= now);
  const pool = valid.length > 0 ? valid : certificates;
  if (!pool.length) return '';
  if (selectedId && pool.some((c) => c.id === selectedId)) return selectedId;
  return pool[0].id;
};

// macOS Keychain certificates use the system's own authorization (password/Touch ID), never a PIN
export const certificateRequiresPin = (certificates: Certificate[], certificateId: string, isUnix: boolean): boolean => {
  const cert = certificates.find((c) => c.id === certificateId);
  return isUnix && cert?.source !== 'macos-keychain';
};

// The sign_document request for the current tab and mode (quick firma, quick visto bueno, advanced, or advanced with a profile)
export const buildSignRequest = (choices: SignChoices, ctx: SignRequestContext): SignRequest => {
  const base = {
    action: 'sign_document' as const,
    local_path: ctx.localPath,
    filename: ctx.filename,
    certificate_id: ctx.certificateId,
    pin: ctx.requiresPin ? ctx.pin : undefined,
    ruc: '',
    logo_url: ctx.logoUrl,
    // An uploaded PNG: its staged copy for installed agents, and inline for newer ones
    ...(ctx.logo ? { ...(ctx.logo.path ? { logo_path: ctx.logo.path } : {}), logo_base64: ctx.logo.base64 } : {}),
    client_name: ctx.clientName,
    client_version: ctx.clientVersion,
  };
  const quickPlace = `${ctx.ciudad}, Peru`;
  if (choices.tab === 'quick' && choices.mode === 'firma') {
    return { ...base, cargo: ctx.cargo, motivo: choices.motivo, lugar: quickPlace, stamp_x: 0, stamp_y: 0, visto_bueno: false, page_mode: 'first', pages: [] };
  }
  if (choices.tab === 'quick') {
    return { ...base, cargo: '', motivo: VISTO_BUENO_MOTIVO, lugar: quickPlace, stamp_x: 0, stamp_y: 0, visto_bueno: true, page_mode: 'first', pages: [] };
  }
  // Advanced with a profile: it places the stamp (its style wins over the mode)
  if (choices.profile) {
    const p = profilePlacement(choices.profile);
    const vb = p.stampStyle === 'visto_bueno';
    return {
      ...base,
      cargo: p.cargo ?? (vb ? '' : ctx.cargo),
      motivo: p.motivo ?? (vb ? VISTO_BUENO_MOTIVO : choices.motivo),
      lugar: p.lugar ?? choices.lugar,
      stamp_x: p.stampX,
      stamp_y: p.stampY,
      visto_bueno: vb,
      stamp_style: p.stampStyle,
      page_mode: p.pageMode,
      pages: p.pages,
    };
  }
  return {
    ...base,
    cargo: choices.mode === 'firma' ? ctx.cargo : '',
    motivo: choices.mode === 'visto_bueno' ? VISTO_BUENO_MOTIVO : choices.motivo,
    lugar: choices.lugar,
    stamp_x: parseFloat(choices.stampPos.x.toFixed(4)),
    stamp_y: parseFloat(choices.stampPos.y.toFixed(4)),
    visto_bueno: choices.mode === 'visto_bueno',
    page_mode: choices.pageMode,
    pages: choices.pageMode === 'list' ? choices.selectedPages : [],
  };
};

// Adds or removes a page, keeping the list sorted
export const togglePageIn = (pages: number[], page: number): number[] => (pages.includes(page) ? pages.filter((p) => p !== page) : [...pages, page].sort((a, b) => a - b));

// Case-insensitive name match or DNI substring
export const filterCertificates = (certificates: Certificate[], search: string): Certificate[] => {
  const q = search.toLowerCase();
  return certificates.filter((c) => c.common_name.toLowerCase().includes(q) || c.dni.includes(search));
};

// Expired or flagged invalid by the agent: shown, but not selectable
export const isCertificateExpired = (cert: Certificate, now: Date = new Date()): boolean => !cert.is_valid || new Date(cert.not_after) < now;
