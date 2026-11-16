import type { ReactNode } from 'react';

// Connection state shown in the header badge

export type AgentStatus = 'connected' | 'disconnected' | 'connecting';

export interface AgentInfo {
  status: AgentStatus;
  version: string | null;
  platform: string | null;
  documents_path: string | null;
}

// ─── health_check ─────────────────────────────────────────────────────────────

export interface HealthCheckRequest {
  action: 'health_check';
}

// ─── list_certificates ────────────────────────────────────────────────────────

export interface ListCertificatesRequest {
  action: 'list_certificates';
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
//
// Desktop-only difference from the web app: instead of `url` (the agent
// downloads the document from a server the SGD web app already uploaded it
// to), the file is already on the user's disk, picked with a native file
// dialog — so we send `local_path` and the agent signs it in place.

export interface SignRequest {
  action: 'sign_document';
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
  page_mode?: 'all' | 'first' | 'last' | 'list';
  pages?: number[];
  logo_url?: string;
  // Identifica el cliente que pidió la firma — el agente lo usa para armar
  // el campo PAdES 'Ubicación' con trazabilidad técnica (igual al formato
  // de FirmaONPE). Se envía 'Firma Desktop' + la versión real de la app
  // (ver App.tsx), a diferencia del SGD web que manda su propio nombre.
  client_name?: string;
  client_version?: string;
}

export interface SignResponse {
  status: 'success' | 'error';
  action: 'sign_document';
  message: string;
  filename?: string;
  data?: string;
  size?: number;
  path?: string;
  pages_stamped?: number;
  error?: string;
}

// ─── validate_document ─────────────────────────────────────────────────────────
//
// Same desktop adaptation as sign_document: `local_path` instead of `url`.

export interface ValidateDocumentRequest {
  action: 'validate_document';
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
  status: 'success' | 'error';
  action?: 'validate_document';
  message: string;
  valid?: boolean;
  signatures?: ValidatedSignature[];
  count?: number;
  error?: string;
}

// ─── open_base64_doc ───────────────────────────────────────────────────────────
//
// En el navegador no hay rutas locales: la consola web le entrega el PDF al
// agente en base64, el agente lo guarda en su carpeta de documentos (y lo abre
// con el visor del sistema) y devuelve la ruta, que luego se usa como
// `local_path` para firmar o validar.

export interface OpenBase64DocRequest {
  action: 'open_base64_doc';
  filename: string;
  data: string;
  year?: string;
}

// ─── Unión de todas las acciones ───────────────────────────────────────────────

export type AgentAction = HealthCheckRequest | ListCertificatesRequest | SignRequest | ValidateDocumentRequest | OpenBase64DocRequest;

// Last list_certificates error
export interface CertError {
  message: string;
  code?: string;
}

export type SigningStatus = 'idle' | 'signing' | 'success' | 'error';

export type ValidateStatus = 'idle' | 'validating' | 'done' | 'error';

// What useAgentWebSocket exposes (one shared connection, AgentProvider)
export interface AgentApi {
  agentInfo: AgentInfo;
  certificates: Certificate[];
  isListingCertificates: boolean;
  certError: CertError | null;
  signingStatus: SigningStatus;
  signResponse: SignResponse | null;
  listCertificates: (can?: string) => void;
  signDocument: (request: SignRequest) => void;
  resetSigningStatus: () => void;
  validateStatus: ValidateStatus;
  validateResponse: ValidateResponse | null;
  validateDocument: (request: Omit<ValidateDocumentRequest, 'action'>) => void;
  resetValidateStatus: () => void;
  // Copies a PDF to the agent's disk (open_base64_doc) and resolves with its local path
  stageDocument: (filename: string, base64: string) => Promise<string>;
}

export interface AgentProviderProps {
  children: ReactNode;
}

export interface AgentStatusBadgeProps {
  agentInfo: AgentInfo;
  // On small screens show only the status dot
  compact?: boolean;
}
