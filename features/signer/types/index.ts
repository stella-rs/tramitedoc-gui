import type { PickedFile } from '@/lib/types';
import type { Dispatch, SetStateAction } from 'react';
import type { CertError, Certificate, SignRequest } from '@/features/agent/types';
import type { SigningProfile, StampStyle } from '@/features/profiles/types';
import type { CertificateChoice, CertificateOption, ValidationReport } from '@/features/systems/types';
import type { ApiFailure } from '@/lib/api/types';

// Firma Digital or Visto Bueno: each mode starts with a clean signer
export type SignerMode = 'firma' | 'visto_bueno';

// Quick (defaults) or advanced (pages and stamp position) signing
export type SignerTab = 'quick' | 'advanced';

export type PageMode = 'all' | 'first' | 'last' | 'list';

// Stamp position as fractions of the page (0 = not chosen)
export interface StampPos {
  x: number;
  y: number;
}

// Box drawn while picking the stamp position, in CSS pixels
export interface StampSize {
  w: number;
  h: number;
}

// A PDF the agent can read: `path` is what `local_path` expects
export interface AgentPdf {
  name: string;
  bytes: Uint8Array;
  path: string;
}

export interface UseAgentPdfResult {
  file: AgentPdf | null;
  preparing: boolean;
  error: string | null;
  // Opens the picker, or uses `given` (a dropped file)
  pick: (given?: PickedFile) => Promise<AgentPdf | null>;
  // A drop that brought no usable file
  reject: (message: string) => void;
  clear: () => void;
}

// Everything a sign_document request needs besides the UI choices
export interface SignRequestContext {
  localPath: string;
  filename: string;
  certificateId: string;
  pin?: string;
  requiresPin: boolean;
  ciudad: string;
  cargo: string;
  logoUrl: string;
  clientName: string;
  clientVersion: string;
  // PNG for this signature only; absent = the agent's installed default logo
  logo?: SignLogo | null;
}

// The UI choices that shape a sign_document request
export interface SignChoices {
  mode: SignerMode;
  tab: SignerTab;
  motivo: string;
  lugar: string;
  pageMode: PageMode;
  selectedPages: number[];
  stampPos: StampPos;
  // Advanced only: a signing profile places the stamp (position, pages, reason, cargo, place, style)
  profile?: GuideProfile | null;
}

export interface UseSignerStateOptions {
  mode: SignerMode;
  isUnix: boolean;
  certificates: Certificate[];
  signDocument: (request: SignRequest) => void;
  localPath: string;
  filename: string;
  ciudad?: string;
  cargo?: string;
  defaultTab?: SignerTab;
  defaultPageMode?: PageMode;
  logoUrl?: string;
  logo?: SignLogo | null;
  profile?: GuideProfile | null;
}

export interface SignerState {
  activeTab: SignerTab;
  setActiveTab: (tab: SignerTab) => void;
  selectedCertId: string;
  setSelectedCertId: (id: string) => void;
  effectiveSelectedCertId: string;
  lugar: string;
  setLugar: (value: string) => void;
  motivo: string;
  setMotivo: (value: string) => void;
  pageMode: PageMode;
  setPageMode: (mode: PageMode) => void;
  stampPos: StampPos;
  setStampPos: (pos: StampPos) => void;
  isPickingPos: boolean;
  setIsPickingPos: Dispatch<SetStateAction<boolean>>;
  pdfPageCount: number;
  setPdfPageCount: (count: number) => void;
  selectedPages: number[];
  togglePage: (page: number) => void;
  showPinModal: boolean;
  setShowPinModal: (open: boolean) => void;
  handleSign: () => void;
  handlePinConfirm: (pin: string) => void;
  resetState: () => void;
}

// Outcome of saving the signed PDF (desktop shows where it went)
export interface SaveMessage {
  ok: boolean;
  text: string;
}

export interface CertificateListState {
  certificates: Certificate[];
  selectedCertId: string;
  onSelectCert: (id: string) => void;
  isListing: boolean;
  error: CertError | null;
  onRefresh: () => void;
}

// What SignerView renders, prepared by useSignerView
export interface SignerViewModel {
  isConnected: boolean;
  // PNG for this signature (staged in the agent), or the agent's default logo
  logo: UseSignLogoResult;
  // Signing profiles (needs the admin session) and the one placing the stamp ('' = manual)
  session: AdminSession;
  guides: UseProfileGuidesResult;
  profileId: string;
  setProfileId: (id: string) => void;
  signingStatus: 'idle' | 'signing' | 'success' | 'error';
  signErrorMessage?: string;
  pdf: UseAgentPdfResult;
  state: SignerState;
  localPath: string;
  filename: string;
  viewerBytes: Uint8Array | null;
  signedBytes: Uint8Array | null;
  saveMessage: SaveMessage | null;
  stampSize: StampSize;
  isFormValid: boolean;
  certList: CertificateListState;
  signLabel: string;
  handlePickFile: (given?: PickedFile) => Promise<void>;
  handleSave: () => Promise<void>;
  handleAccept: () => void;
  handlePositionSelected: (x: number, y: number) => void;
  resetSigningStatus: () => void;
}

export interface SignPageModel {
  mode: SignerMode;
  setMode: (mode: SignerMode) => void;
  source: SignSource;
  setSource: (source: SignSource) => void;
  session: AdminSession;
}

export interface SignerContentProps {
  mode: SignerMode;
  view: SignerViewModel;
}

export interface SignerViewProps {
  mode: SignerMode;
  session: AdminSession;
}

export interface SignerTabSelectorProps {
  mode: SignerMode;
  activeTab: SignerTab;
  onChange: (tab: SignerTab) => void;
}

export interface CertificateListProps extends CertificateListState {
  // Taller list in quick mode (no advanced options below it)
  tall?: boolean;
}

export interface CertificateItemProps {
  cert: Certificate;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export interface CertificateSearch {
  search: string;
  setSearch: (value: string) => void;
  filtered: Certificate[];
}

export interface MotivoSelectProps {
  value: string;
  onChange: (value: string) => void;
}

export interface PinModalProps {
  isOpen: boolean;
  onConfirm: (pin: string) => void;
  onCancel: () => void;
}

export interface PinInput {
  pin: string;
  setPin: (value: string) => void;
  showPin: boolean;
  toggleShowPin: () => void;
  confirm: () => void;
  cancel: () => void;
}

export interface AdvancedOptionsProps {
  pdfPageCount: number;
  pageMode: PageMode;
  onPageModeChange: (mode: PageMode) => void;
  selectedPages: number[];
  onTogglePage: (page: number) => void;
  stampPos: StampPos;
  onClearStamp: () => void;
  isPickingPos: boolean;
  onTogglePickingPos: () => void;
  // Only "first" page and no position picking (documents with a fixed layout)
  isRestricted?: boolean;
}

export interface SigningErrorProps {
  message?: string;
}

// ─── Certificate source, logo and guide (profile) of a signature ───

// "Mi certificado (agente)" or "Certificado de prueba (servidor)", only to check the stamp position
export type SignSource = 'agent' | 'test';

// The fields of a signing profile that place a stamp
export type GuideProfile = Pick<SigningProfile, 'id' | 'key_id' | 'name' | 'stamp_x' | 'stamp_y' | 'page_mode' | 'pages' | 'reason' | 'cargo' | 'lugar' | 'visto_bueno'> & Partial<Pick<SigningProfile, 'stamp_style'>>;

// Where and how the stamp goes, from a profile or the manual choices
export interface Placement {
  stampX: number;
  stampY: number;
  pageMode: PageMode;
  pages: number[];
  motivo?: string;
  cargo?: string;
  lugar?: string;
  stampStyle?: StampStyle;
}

// A PNG for one signature (never stored); `path` once the agent holds a copy (open_base64_doc)
export interface SignLogo {
  name: string;
  bytes: Uint8Array;
  base64: string;
  path: string | null;
}

export interface UseSignLogoResult {
  logo: SignLogo | null;
  busy: boolean;
  error: string | null;
  // Opens the picker, or uses `given` (a dropped PNG)
  pick: (given?: PickedFile) => Promise<void>;
  reject: (message: string) => void;
  clear: () => void;
}

export interface ProfileGuideOption {
  id: string;
  // "<perfil> · Global" or "<perfil> · SGD de <entidad>"
  label: string;
  global: boolean;
}

export interface UseProfileGuidesResult {
  options: ProfileGuideOption[];
  loading: boolean;
  error: ApiFailure | null;
  find: (id: string) => GuideProfile | null;
}

// Admin session for the server options (test certificate, profiles, server validation)
export interface AdminSession {
  available: boolean;
  loading: boolean;
  configured: boolean;
  login: () => void;
}

// POST /api/admin/test-sign-pdf body
export interface TestSignPdfInput {
  pdf_base64: string;
  filename?: string;
  tenant?: string;
  certificate_id?: string;
  logo_png_base64?: string;
  profile_id?: string;
  stamp_style?: StampStyle;
  stamp_x?: number;
  stamp_y?: number;
  page_mode?: PageMode;
  pages?: number[];
  motivo?: string;
  cargo?: string;
  lugar?: string;
}

// 'profile': the chosen profile's logo_url (no PNG uploaded)
export type TestLogoSource = 'upload' | 'profile' | 'tenant' | 'default';

export interface TestSignPdfResult {
  ok: boolean;
  error: string | null;
  filename: string;
  pdf_base64: string | null;
  pages_stamped: number;
  stamp_style: StampStyle;
  duration_ms: number;
  certificate: { id: string; subject: string; source: 'builtin' | 'tenant' };
  logo_source: TestLogoSource;
  validation: ValidationReport | null;
}

// What the test signature is built from (raw UI state)
export interface TestSignChoices {
  file: Pick<PickedFile, 'name' | 'bytes'>;
  mode: SignerMode;
  // Entity id ('' = none: built-in certificate and default logos)
  tenantId: string;
  certificateChoice: CertificateChoice;
  logo: Pick<SignLogo, 'base64'> | null;
  // Profile id ('' = manual position)
  profileId: string;
  stampPos: StampPos;
  pageMode: PageMode;
  selectedPages: number[];
  motivo: string;
}

export interface UseTestSignPdfResult {
  busy: boolean;
  error: string | null;
  result: TestSignPdfResult | null;
  signedBytes: Uint8Array | null;
  sign: (input: TestSignPdfInput) => Promise<void>;
  reset: () => void;
}

export interface TestSignerViewModel {
  file: PickedFile | null;
  fileError: string | null;
  pickFile: (given?: PickedFile) => Promise<void>;
  rejectFile: (message: string) => void;
  tenantId: string;
  setTenantId: (id: string) => void;
  certificateOptions: CertificateOption[];
  certificateChoice: CertificateChoice;
  setCertificateChoice: (value: CertificateChoice) => void;
  logo: UseSignLogoResult;
  // What is stamped without an uploaded PNG
  defaultLogoLabel: string;
  guides: UseProfileGuidesResult;
  profileId: string;
  setProfileId: (id: string) => void;
  motivo: string;
  setMotivo: (value: string) => void;
  pageMode: PageMode;
  setPageMode: (mode: PageMode) => void;
  selectedPages: number[];
  togglePage: (page: number) => void;
  stampPos: StampPos;
  setStampPos: (pos: StampPos) => void;
  isPickingPos: boolean;
  togglePickingPos: () => void;
  pdfPageCount: number;
  setPdfPageCount: (count: number) => void;
  handlePositionSelected: (x: number, y: number) => void;
  stampSize: StampSize;
  viewerBytes: Uint8Array | null;
  busy: boolean;
  error: string | null;
  result: TestSignPdfResult | null;
  // Certificate and logo the server used, in words
  resultSummary: string[];
  canSign: boolean;
  sign: () => void;
  download: () => void;
  again: () => void;
}

export interface SignSourceSwitchProps {
  value: SignSource;
  onChange: (source: SignSource) => void;
}

export interface SignLogoPickerProps {
  logo: UseSignLogoResult;
  defaultLabel: string;
  hint?: string;
  disabled?: boolean;
}

export interface ProfileGuideSelectProps {
  id: string;
  guides: UseProfileGuidesResult;
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
}

export interface AdminLoginNoticeProps {
  session: AdminSession;
  what: string;
}

export interface TestSignResultProps {
  result: TestSignPdfResult;
  summary: string[];
}

export interface TestSignerViewProps {
  mode: SignerMode;
}
