import type { PickedFile } from '@/lib/types';
import type { FormEvent, ReactNode } from 'react';
import type { ActionQueryState } from '@/hooks/types';
import type { ApiFailure } from '@/lib/api/types';
import type { SigningProfile, StampStyle } from '@/features/profiles/types';

// ─── tramitedoc-api contract (crates/adapters/api-http): dates in ISO 8601 ───

// Credential (API key) of an integrated system
export interface ApiKey {
  id: string;
  // Public 18-char [a-z0-9] identifier used in console URLs (/system/<slug>)
  slug: string;
  name: string;
  is_active: boolean;
  check_domains: boolean;
  // 2.x: every signature needs the Zitadel user (X-Signer-Token); absent = not required
  require_signer?: boolean;
  // 2.x: entity (tenant UUID) whose Zitadel its users come from; absent = global Zitadel
  tenant_id?: string;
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
  require_signer?: boolean;
  expires_at?: string;
  // Entity UUID or slug
  tenant_id?: string;
}

// The plaintext key (`key`) is returned only here, once
export interface CreateKeyResult {
  message: string;
  key: string;
  name: string;
  id: string;
  slug: string;
}

export interface UpdateKeyInput {
  name?: string;
  check_domains?: boolean;
  require_signer?: boolean;
  // null removes the expiration
  expires_at?: string | null;
  // null detaches the key from its entity
  tenant_id?: string | null;
}

export interface AddDomainResult {
  key_id: string;
  domain: string;
}

// The part of a signing profile this page needs (GET /api/admin/profiles); the full type belongs to features/profiles
export interface SystemProfile extends Pick<SigningProfile, 'id' | 'key_id' | 'name'>, Partial<Pick<SigningProfile, 'signature_level' | 'reason' | 'cargo' | 'page_mode' | 'pages' | 'visto_bueno' | 'stamp_style'>> {}

export interface SystemProfileList {
  profiles: SystemProfile[];
  total: number;
}

// One bundled template's PDF, for the thumbnail and preview
export interface TestTemplatePdf {
  id: string;
  filename: string;
  pdf_base64: string;
}

export type TestExpectation = 'signed' | 'rejected';

// Test PDF bundled in the API
export interface TestTemplate {
  id: string;
  name: string;
  description: string;
  pages: number;
  size_bytes: number;
  // What a correct run produces: a signed PDF, or (negative case) a clear rejection. Absent = 'signed'
  expect?: TestExpectation;
}

// Bundled test certificate (issued by the test CA, never trusted in production)
export interface TestCertificate {
  subject: string;
  issuer: string;
  not_after: string;
  password_note: string;
}

export interface TestTemplateList {
  templates: TestTemplate[];
  certificate: TestCertificate;
}

export interface TestSignInput {
  template: string;
  // null = no profile ("Sin perfil")
  profile_id: string | null;
  // Only read by the API when there is no profile
  stamp_style?: StampStyle;
}

// One signature as /api/validate reports it
export interface ValidatedSignature {
  field_name: string;
  name: string;
  dni: string;
  location: string;
  reason: string;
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

export interface ValidationReport {
  valid: boolean;
  count: number;
  message: string;
  signatures: ValidatedSignature[];
}

// Result of a test run: 200 even when signing failed (ok: false)
export interface TestSignResult {
  template: string;
  // Absent (older API) = 'signed'
  expect?: TestExpectation;
  profile_id: string | null;
  // The style the API stamped with; absent in an older API
  stamp_style?: StampStyle;
  ok: boolean;
  error: string | null;
  duration_ms: number;
  pages_stamped: number;
  filename: string;
  pdf_base64: string | null;
  validation: ValidationReport | null;
}

// Logo set of a system, one per stamp design (membrete = the membrete/contador endpoint)
export type SystemLogoKind = StampStyle | 'membrete';

// GET /api/admin/keys/{id}/logos: metadata of an uploaded logo
export interface SystemLogo {
  kind: SystemLogoKind;
  content_type: string;
  size_bytes: number;
  width: number;
  height: number;
  sha256: string;
  updated_at: string;
}

export interface SystemLogoList {
  logos: SystemLogo[];
}

// GET /api/admin/keys/{id}/logos/{kind}
export interface SystemLogoImage extends SystemLogo {
  png_base64: string;
}

// ─── Module logic ───

export type SystemTab = 'resumen' | 'logos' | 'pruebas' | 'perfiles';

export interface LogoKindInfo {
  kind: SystemLogoKind;
  label: string;
  usage: string;
}

// An uploaded logo's image as loaded for its card
export type LogoImageState = { status: 'loading' } | { status: 'ready'; src: string } | { status: 'failed'; error: string };

// Who a test signs as: a profile, or no profile with the chosen stamp style
export interface TestSubject {
  profileId: string | null;
  stampStyle: StampStyle | null;
}

export type KeyStatus = 'active' | 'revoked' | 'expired';

// One cell of the test matrix: a bundled template signed with a profile (null = "Sin perfil")
export interface TestCase extends TestSubject {
  template: string;
}

export type RunState =
  | { status: 'running' }
  // `pdf`: the signed PDF's bytes, decoded once for its thumbnail and preview
  | { status: 'done'; result: TestSignResult; pdf: Uint8Array | null }
  // The request itself failed (network, 4xx/5xx), so there is no result body
  | { status: 'failed'; error: string };

export type Verdict = 'pass' | 'fail' | 'running';

export interface RunSummary {
  total: number;
  passed: number;
  failed: number;
  running: number;
}

// A template's PDF as loaded for its thumbnail; `outdated`: the API has no template PDF endpoint (404)
export type TemplatePdf = { status: 'loading' } | { status: 'ready'; bytes: Uint8Array } | { status: 'failed'; error: string; outdated: boolean };

// What a result card shows instead of (or as) its thumbnail
export type ResultThumb = { kind: 'running' } | { kind: 'pdf'; bytes: Uint8Array } | { kind: 'rejected' } | { kind: 'failed' };

export interface PreviewDoc {
  title: string;
  description?: string;
  filename: string;
  bytes: Uint8Array;
  // Damaged on purpose (negative test): not rendered, only downloadable
  damaged?: boolean;
}

// ─── Hooks ───

export interface MutationState {
  busy: boolean;
  error: string | null;
}

export interface UseCreateKeyResult extends MutationState {
  createKey: (input: CreateKeyInput) => Promise<CreateKeyResult | null>;
  clearError: () => void;
}

export interface UseUpdateKeyResult extends MutationState {
  updateKey: (id: string, input: UpdateKeyInput) => Promise<boolean>;
  clearError: () => void;
}

export interface UseRevokeKeyResult {
  // Resolves with an error message, or null when the key was revoked
  revokeKey: (id: string) => Promise<string | null>;
}

export interface UseDomainMutationResult {
  run: (id: string, domain: string) => Promise<ApiFailure | null>;
}

export interface UseTestSignResult {
  testSign: (id: string, input: TestSignInput) => Promise<RunState>;
}

export interface KeyFormValues {
  name: string;
  checkDomains: boolean;
  requireSigner: boolean;
  // datetime-local value ('' = no expiration)
  expires: string;
  // Entity id ('' = none, global Zitadel)
  tenantId: string;
}

export interface UseKeyCreateFormResult {
  values: KeyFormValues;
  setValues: (changes: Partial<KeyFormValues>) => void;
  busy: boolean;
  error: string | null;
  result: CreateKeyResult | null;
  submit: (e: FormEvent) => Promise<void>;
  reset: () => void;
}

export interface UseKeyEditFormResult {
  values: KeyFormValues;
  setValues: (changes: Partial<KeyFormValues>) => void;
  busy: boolean;
  error: string | null;
  submit: (e: FormEvent) => Promise<void>;
}

export interface UseKeyDomainsResult {
  domains: AllowedDomain[];
  loading: boolean;
  loaded: boolean;
  loadError: ApiFailure | null;
  domain: string;
  setDomain: (value: string) => void;
  // 'add', a domain being removed, or null
  busy: string | null;
  error: string | null;
  add: (e: FormEvent) => Promise<void>;
  remove: (domain: string) => Promise<void>;
}

export interface UseSystemsPageResult {
  keys: ApiKey[];
  // Entity name of a key ('' = none or unknown)
  tenantName: (key: ApiKey) => string;
  total: number | null;
  loading: boolean;
  loaded: boolean;
  error: ApiFailure | null;
  reload: () => void;
  // Some key came without a slug: the API is older than the console
  outdated: boolean;
  open: (key: ApiKey) => void;
  creating: boolean;
  setCreating: (open: boolean) => void;
  editing: ApiKey | null;
  setEditing: (key: ApiKey | null) => void;
  domainsOf: ApiKey | null;
  setDomainsOf: (key: ApiKey | null) => void;
  revoking: ApiKey | null;
  setRevoking: (key: ApiKey | null) => void;
  confirmRevoke: () => Promise<string | null>;
}

export interface UseUploadLogoResult {
  // Resolves with an error message, or null when stored
  upload: (id: string, kind: SystemLogoKind, pngBase64: string) => Promise<string | null>;
}

export interface UseDeleteLogoResult {
  // Resolves with an error message, or null when deleted
  remove: (id: string, kind: SystemLogoKind) => Promise<string | null>;
}

export interface LogoCardData extends LogoKindInfo {
  logo: SystemLogo | null;
  image: LogoImageState | null;
  busy: boolean;
  error: string | null;
}

export interface UseSystemLogosResult {
  cards: LogoCardData[];
  loading: boolean;
  loaded: boolean;
  // The API has no logo endpoints (404 on the collection)
  outdated: boolean;
  error: ApiFailure | null;
  revoked: boolean;
  // Opens the picker, or uploads `given` (a dropped PNG)
  upload: (kind: SystemLogoKind, given?: PickedFile) => void;
  // A drop that brought no usable file
  reject: (kind: SystemLogoKind, message: string) => void;
  askDelete: (kind: SystemLogoKind) => void;
  deleting: LogoKindInfo | null;
  cancelDelete: () => void;
  confirmDelete: () => Promise<string | null>;
}

export interface UseSystemTabResult {
  tab: SystemTab;
  setTab: (tab: SystemTab) => void;
}

export interface SystemProfileRow {
  profile: SystemProfile;
  scope: 'propio' | 'global';
  stampLabel: string;
  detail: string;
}

export interface UseSystemDetailPageResult {
  slug: string;
  apiKey: ApiKeyDetail | undefined;
  // Entity name of the key ('' = none)
  tenantName: string;
  loading: boolean;
  error: ApiFailure | null;
  notFound: boolean;
  // The key came without a slug: the API is older than the console
  outdated: boolean;
  reload: () => void;
  // The key, its profiles and its logos
  reloadAll: () => void;
  editing: boolean;
  setEditing: (open: boolean) => void;
  domainsOpen: boolean;
  closeDomains: () => void;
  openDomains: () => void;
  revoking: boolean;
  setRevoking: (open: boolean) => void;
  confirmRevoke: () => Promise<string | null>;
  tab: SystemTab;
  setTab: (tab: SystemTab) => void;
  profiles: ActionQueryState<SystemProfileList>;
  profileRows: SystemProfileRow[];
  logos: ActionQueryState<SystemLogoList | null>;
  // Uploaded logos / known kinds; null while unknown (loading or older API)
  logoCount: number | null;
  // Small counter next to a tab's label
  tabCounts: Partial<Record<SystemTab, string>>;
}

export interface TemplateRow {
  template: TestTemplate;
  pdf: TemplatePdf | undefined;
  summary: RunSummary;
}

export interface ResultRow {
  testCase: TestCase;
  state: RunState;
  templateName: string;
  profileName: string;
  stampLabel: string;
  thumb: ResultThumb;
  // The signed PDF can be opened in the preview
  previewable: boolean;
  result: TestSignResult | null;
  reason: string | null;
  rejectedOk: string | null;
}

export interface ProfileChip {
  id: string | null;
  name: string;
  // 'propio' / 'global'; absent for "Sin perfil"
  scope?: string;
  selected: boolean;
}

export interface UseSystemTestsResult {
  certificate: TestCertificate | undefined;
  templatesLoading: boolean;
  templatesLoaded: boolean;
  // The API has no test endpoints (404): it must be restarted/updated
  templatesOutdated: boolean;
  error: ApiFailure | null;
  pdfError: Extract<TemplatePdf, { status: 'failed' }> | undefined;
  profileChips: ProfileChip[];
  profilesLoaded: boolean;
  noProfiles: boolean;
  toggleProfile: (id: string | null) => void;
  // "Sin perfil" is selected, so its stamp style applies
  noProfileSelected: boolean;
  noProfileStyle: StampStyle;
  setNoProfileStyle: (style: StampStyle) => void;
  templateRows: TemplateRow[];
  results: ResultRow[];
  summary: RunSummary;
  progress: { done: number; total: number } | null;
  busy: boolean;
  revoked: boolean;
  canRun: boolean;
  runAll: () => void;
  runTemplate: (templateId: string) => void;
  stop: () => void;
  clearResults: () => void;
  preview: PreviewDoc | null;
  previewTemplate: (template: TestTemplate) => void;
  previewResult: (row: ResultRow) => void;
  closePreview: () => void;
  downloadResult: (row: ResultRow) => void;
}

// ─── Components ───

export interface KeyStatusBadgeProps {
  apiKey: ApiKey;
}

export interface KeyCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}

export interface KeyRawRevealProps {
  result: CreateKeyResult;
  onDone: () => void;
}

export interface KeyEditDialogProps {
  apiKey: ApiKey | null;
  onClose: () => void;
  onSaved: () => void;
}

export interface KeyDomainsDialogProps {
  apiKey: ApiKey | null;
  onClose: () => void;
}

export interface SystemFactProps {
  label: string;
  children: ReactNode;
}

export interface SystemIdentifierProps {
  value: string;
  label: string;
}

export interface SystemNotFoundProps {
  slug: string;
}

export interface OutdatedApiNoticeProps {
  // Replaces the generic text (slug and tests) when another missing feature is the cause
  message?: string;
  suffix?: string;
  className?: string;
}

export interface SystemTestsProps {
  apiKey: ApiKey;
  profiles: ActionQueryState<SystemProfileList>;
}

export interface SystemHeaderProps {
  apiKey: ApiKeyDetail;
  loading: boolean;
  onReload: () => void;
  onEdit: () => void;
  onDomains: () => void;
  onRevoke: () => void;
}

export interface SystemOverviewProps {
  apiKey: ApiKeyDetail;
  // Entity name ('' = none: global Zitadel)
  tenantName: string;
  logoCount: number | null;
  profileRows: SystemProfileRow[];
  onTab: (tab: SystemTab) => void;
  onDomains: () => void;
}

export interface SystemFactCardProps {
  title: string;
  icon: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}

export interface SystemStatTileProps {
  label: string;
  value: ReactNode;
  hint: ReactNode;
  icon: ReactNode;
  onClick: () => void;
}

export interface SystemLogosProps {
  apiKey: ApiKey;
  logos: ActionQueryState<SystemLogoList | null>;
}

export interface SystemLogoCardProps {
  card: LogoCardData;
  disabled: boolean;
  // Opens the picker, or uploads `given` (a dropped PNG)
  onUpload: (given?: PickedFile) => void;
  onReject: (message: string) => void;
  onDelete: () => void;
}

export interface SystemProfilesProps {
  apiKey: ApiKeyDetail;
  rows: SystemProfileRow[];
  loading: boolean;
  loaded: boolean;
  error: ApiFailure | null;
  // After creating the SGD profiles
  onCreated: () => void;
}

export interface TestResultThumbProps {
  thumb: ResultThumb;
  label: string;
}

export interface TestResultCardProps {
  row: ResultRow;
  onOpen: () => void;
  onDownload: () => void;
}

export interface TestVerdictBadgeProps {
  state: RunState;
}

export interface TestSignatureSummaryProps {
  result: TestSignResult;
}

export interface PdfThumbnailProps {
  bytes: Uint8Array | null;
  loading?: boolean;
  failed?: boolean;
  // Damaged on purpose (negative test): never handed to pdf.js
  damaged?: boolean;
  label: string;
  // Omitted: the thumbnail is decorative (its row or card opens the preview)
  onOpen?: () => void;
}

export interface PdfPreviewDialogProps {
  doc: PreviewDoc | null;
  onClose: () => void;
}
