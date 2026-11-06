// Tipos del contrato REST de tramitedoc-api (crates/adapters/api-http).
// Las fechas llegan en ISO 8601 (UTC, microsegundos).

export interface Health {
  status: string;
  version: string;
  service: string;
}

/** Credencial de un sistema integrado (API key). */
export interface ApiKey {
  id: string;
  name: string;
  is_active: boolean;
  check_domains: boolean;
  created_at: string;
  last_used_at: string | null;
  expires_at: string | null;
}

export interface AllowedDomain {
  domain: string;
  created_at: string;
}

export interface ApiKeyDetail extends ApiKey {
  domains: AllowedDomain[];
}

export interface ApiKeyList {
  keys: ApiKey[];
  total: number;
}

export interface CreateKeyInput {
  name: string;
  check_domains: boolean;
  expires_at?: string;
}

/** La key en claro (`key`) solo se devuelve aquí, una vez. */
export interface CreateKeyResult {
  message: string;
  key: string;
  name: string;
}

export interface UpdateKeyInput {
  name?: string;
  check_domains?: boolean;
  /** `null` quita el vencimiento. */
  expires_at?: string | null;
}

export interface AddDomainResult {
  key_id: string;
  domain: string;
}

export interface AuditEntry {
  id: string;
  api_key_id: string | null;
  key_name: string | null;
  action: string;
  pfx_domain: string | null;
  pdf_hash: string | null;
  pages_stamped: number | null;
  success: boolean;
  error: string | null;
  ts: string;
}

export interface AuditPage {
  audit: AuditEntry[];
  limit: number;
  offset: number;
}

// ─── Perfiles de firma (modelo "agente automatizado" de Firma Perú) ─────────

export type SignatureLevel = "B" | "T" | "LT";
export type PageMode = "first" | "last" | "all" | "list";

export interface SigningProfile {
  id: string;
  /** null = perfil global (disponible para todos los sistemas). */
  key_id: string | null;
  name: string;
  signature_level: SignatureLevel;
  tsa_url: string;
  reason: string;
  cargo: string;
  lugar: string;
  page_mode: PageMode;
  pages: number[];
  /** Esquina superior izquierda del sello, fracción del ancho (0 = default). */
  stamp_x: number;
  /** Esquina superior izquierda del sello, fracción del alto desde arriba (0 = default). */
  stamp_y: number;
  visto_bueno: boolean;
  logo_url: string;
  created_at: string;
  updated_at: string;
}

export type ProfileInput = Omit<SigningProfile, "id" | "created_at" | "updated_at">;
export type ProfileUpdate = Partial<ProfileInput>;

export interface ProfileList {
  profiles: SigningProfile[];
  total: number;
}

/** Filtro de listado: id de una key, "global", o todos (undefined). */
export type ProfileScope = string | "global" | undefined;
