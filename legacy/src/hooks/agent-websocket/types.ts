// ─── Agent state ────────────────────────────────────────────────────────

export type AgentStatus = "connected" | "disconnected" | "connecting";

export interface AgentInfo {
  status: AgentStatus;
  version: string | null;
  platform: string | null;
  documents_path: string | null;
}

// ─── health_check ─────────────────────────────────────────────────────────────

export interface HealthCheckRequest {
  action: "health_check";
}

// ─── list_certificates ────────────────────────────────────────────────────────

export interface ListCertificatesRequest {
  action: "list_certificates";
  can?: string;
}

export interface Certificate {
  id: string;
  subject: string;
  issuer: string;
  serial_number: string;
  not_before: string;
  not_after: string;
  dni: string;
  common_name: string;
  is_valid: boolean;
  source: string;
}

// ─── sign_document ────────────────────────────────────────────────────────────
// Unlike the SGD web app (which sends `url`), the file is on local disk: send `local_path`, signed in place.

export interface SignRequest {
  action: "sign_document";
  local_path: string;
  filename: string;
  certificate_id: string;
  pin?: string;
  cargo: string;
  ruc?: string;
  motivo: string;
  lugar: string;
  stamp_x: number;
  stamp_y: number;
  visto_bueno?: boolean;
  page_mode?: "all" | "first" | "last" | "list";
  pages?: number[];
  logo_url?: string;
  // Requesting client ("Firma Desktop" + app version); the agent builds the PAdES "Ubicación" field from it.
  client_name?: string;
  client_version?: string;
}

export interface SignResponse {
  status: "success" | "error";
  action: "sign_document";
  message: string;
  filename?: string;
  data?: string;
  size?: number;
  path?: string;
  pages_stamped?: number;
  error?: string;
}

// ─── validate_document ─────────────────────────────────────────────────────────
// Same desktop adaptation as sign_document: `local_path` instead of `url`.

export interface ValidateDocumentRequest {
  action: "validate_document";
  local_path: string;
  filename?: string;
}

export interface ValidatedSignature {
  field_name: string;
  name: string;
  dni: string;
  location: string | null;
  reason: string | null;
  date: string;
  is_visto_bueno: boolean;
  valid: boolean;
  structural_valid: boolean;
  crypto_valid: boolean;
  trust_chain_verified: boolean;
  error: string;
  width_pt: number;
  height_pt: number;
}

export interface ValidateResponse {
  status: "success" | "error";
  action?: "validate_document";
  message: string;
  valid?: boolean;
  signatures?: ValidatedSignature[];
  count?: number;
  error?: string;
}

// ─── open_base64_doc ───────────────────────────────────────────────────────────
// Browser has no local paths: the agent saves the base64 PDF and returns a path to use as `local_path`.

export interface OpenBase64DocRequest {
  action: "open_base64_doc";
  filename: string;
  data: string;
  year?: string;
}

// ─── Union of all actions ───────────────────────────────────────────────

export type AgentAction =
  | HealthCheckRequest
  | ListCertificatesRequest
  | SignRequest
  | ValidateDocumentRequest
  | OpenBase64DocRequest;
