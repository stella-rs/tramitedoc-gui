import { bytesToBase64 } from '@/lib/bytes';
import { BUILTIN_CERTIFICATE } from '@/features/systems/lib/test-sign-body';
import type { TestLogoSource, TestSignChoices, TestSignPdfInput, TestSignPdfResult } from '../types';
import { manualPlacement } from './sign-placement';
import { VISTO_BUENO_MOTIVO } from './signer-options';

// POST /api/admin/test-sign-pdf body: the PDF, the entity (its test certificate and logos), an uploaded logo, and a profile or the manual placement
export const buildTestSignPdfBody = (c: TestSignChoices): TestSignPdfInput => {
  const body: TestSignPdfInput = { pdf_base64: bytesToBase64(c.file.bytes), filename: c.file.name };
  // certificate_id only travels with its entity (the API answers 422 otherwise)
  if (c.tenantId) {
    body.tenant = c.tenantId;
    if (c.certificateChoice !== BUILTIN_CERTIFICATE) body.certificate_id = c.certificateChoice;
  }
  if (c.logo) body.logo_png_base64 = c.logo.base64;
  // A profile carries position, pages, reason and style: the server applies it
  if (c.profileId) return { ...body, profile_id: c.profileId };
  const place = manualPlacement(c.stampPos, c.pageMode, c.selectedPages);
  return {
    ...body,
    stamp_style: c.mode === 'visto_bueno' ? 'visto_bueno' : 'firma',
    ...(place.stampX > 0 || place.stampY > 0 ? { stamp_x: place.stampX, stamp_y: place.stampY } : {}),
    page_mode: place.pageMode,
    ...(place.pageMode === 'list' ? { pages: place.pages } : {}),
    motivo: c.mode === 'visto_bueno' ? VISTO_BUENO_MOTIVO : c.motivo,
  };
};

export const TEST_LOGO_LABELS: Record<TestLogoSource, string> = {
  upload: 'Logo subido para esta firma',
  profile: 'Logo del perfil de firma',
  tenant: 'Logo de la entidad',
  default: 'Logo por defecto del servidor',
};

// What the server signed with, in words
export const testSignSummary = (r: TestSignPdfResult): string[] => [r.certificate.source === 'builtin' ? 'Certificado interno de prueba de la API' : `Certificado de prueba de la entidad: ${r.certificate.subject}`, TEST_LOGO_LABELS[r.logo_source] ?? r.logo_source, `${r.pages_stamped} página(s) sellada(s) · ${r.duration_ms} ms`];

// Without an uploaded PNG: the entity's logos when one is chosen, else the server default
export const testDefaultLogoLabel = (tenantId: string): string => (tenantId ? 'Logos de la entidad elegida (o el por defecto)' : 'Logo por defecto del servidor');
