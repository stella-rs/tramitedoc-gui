import type { AuditEntry } from '../types';

// Every action the API records (tramitedoc-api, audit_rules.rs), in the order of the filter
export const AUDIT_ACTIONS: Record<string, string> = {
  sign_document: 'Firma de documento',
  sign_membrete_document: 'Firma con membrete',
  sign_session: 'Firma con DNIe',
  agent_receipt: 'Firma con el agente',
  'session.create': 'Inicio de firma con DNIe',
  'test.sign': 'Firma de prueba',
  'tenant.create': 'Creó una entidad',
  'tenant.update': 'Editó una entidad',
  'tenant.delete': 'Eliminó una entidad',
  'tenant.logo_save': 'Cambió el logo',
  'tenant.logo_delete': 'Quitó el logo',
  'key.create': 'Creó una credencial',
  'key.update': 'Editó una credencial',
  'key.revoke': 'Revocó una credencial',
  'key.domain_add': 'Agregó un dominio',
  'key.domain_remove': 'Quitó un dominio',
  'key.logo_save': 'Cambió un logo del sistema',
  'key.logo_delete': 'Quitó un logo del sistema',
  'certificate.create': 'Subió un certificado',
  'certificate.generate_test': 'Generó un certificado de prueba',
  'certificate.update': 'Editó un certificado',
  'certificate.delete': 'Eliminó un certificado',
  'users.sync': 'Actualizó usuarios del SGD',
  'template.save': 'Guardó una plantilla',
  'template.delete': 'Eliminó una plantilla',
  'template.pdf_save': 'Subió el PDF de una plantilla',
  'template.pdf_delete': 'Quitó el PDF de una plantilla',
  'template.guide': 'Cambió el sello de prueba',
  'stamp.save': 'Cambió la posición de un sello',
  'stamp.delete': 'Quitó la posición de un sello',
  'sample.create': 'Subió un PDF de prueba',
  'sample.update': 'Editó un PDF de prueba',
  'sample.delete': 'Eliminó un PDF de prueba',
  'profile.create': 'Creó un perfil de firma',
  'profile.update': 'Editó un perfil de firma',
  'profile.delete': 'Eliminó un perfil de firma',
  other: 'Otra operación',
};

const FIELDS: Record<string, string> = {
  name: 'nombre',
  is_active: 'activo',
  is_test: 'solo pruebas',
  allowed_subjects: 'usuarios autorizados',
  tenant_id: 'entidad',
  check_domains: 'validar dominios',
  require_signer: 'exigir firmante',
  expires_at: 'vencimiento',
  issuer: 'Zitadel',
  audiences: 'audiencias',
  dni_claim: 'campo del DNI',
  logo_label: '| Firma Digital',
  description: 'descripción',
  stamp_style: 'sello',
  certificate_key: 'clave',
};

const DETAILS: Record<string, string> = { firma: 'Firma', visto_bueno: 'V°B°', solo_logo: 'Solo logo', recibido: 'Recibido', membrete: 'Membrete' };

// An action newer than this console keeps its code
export const actionLabel = (action: string): string => AUDIT_ACTIONS[action] ?? action;

// Who did it: the person, else the system; null when the API could not know
export const actorOf = (e: AuditEntry): { name: string; note: string } | null => {
  if (e.signer) return { name: e.signer.name || e.signer.sub, note: `DNI ${e.signer.dni || '—'}${e.signer.mfa ? ' · 2FA' : ''}` };
  const a = e.actor;
  if (a && a.type !== 'system') return { name: a.name || a.email || a.sub, note: a.type === 'admin' ? 'Administrador' : `DNI ${a.dni || '—'}` };
  if (a || e.key_name) return { name: e.key_name ?? 'Sistema', note: 'Sistema' };
  return null;
};

// What it was done to, in up to two lines
export const subjectOf = (e: AuditEntry): { title: string; note: string } => {
  if (e.kind !== 'event') {
    const pages = e.pages_stamped ? `${e.pages_stamped} pág.` : '';
    return { title: e.cert_subject ?? e.pfx_domain ?? '', note: [pages, e.pdf_hash ? `SHA-256 ${e.pdf_hash.slice(0, 12)}…` : ''].filter(Boolean).join(' · ') };
  }
  const fields = e.fields
    ?.split(', ')
    .map((f) => FIELDS[f] ?? f)
    .join(', ');
  const detail = e.detail ? (e.action === 'users.sync' ? `${e.detail} con cambios` : (DETAILS[e.detail] ?? e.detail)) : '';
  const title = e.target?.name ?? (e.target?.type === 'document_type' ? `Tipo ${e.target.id ?? ''}`.trim() : (e.target?.id ?? ''));
  const note = [detail, fields ? `Campos: ${fields}` : ''].filter(Boolean).join(' · ');
  return title ? { title, note } : { title: note, note: '' };
};
