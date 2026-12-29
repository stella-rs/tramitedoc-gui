import type { ActionQueryState } from '@/hooks/types';
import type { ActionResult, ApiFailure } from '@/lib/api/types';
import type { PickedFile } from '@/lib/types';
import type { Tenant, TenantUser, TenantUserList } from '@/features/tenants/types';

// `.pfx` stored encrypted in the API; neither the file nor its password ever come back
export interface ServerCertificate {
  id: string;
  name: string;
  subject: string;
  issuer: string;
  serial: string;
  // Certificate DNI: the Zitadel user with that DNI may use it
  dni: string;
  // Name of the entity's SGD user with that DNI; null = nobody, absent in an older API
  holder_name?: string | null;
  not_before: string;
  not_after: string;
  // Zitadel `sub`s allowed besides the owner
  allowed_subjects: string[];
  // 2.x: entity (tenant UUID) whose users may use it; null/absent = global Zitadel
  tenant_id?: string | null;
  // Only for signing tests of its entity, never real documents; absent in an older API
  is_test?: boolean;
  // Signing with it asks for its key; absent in an older API
  has_key?: boolean;
  is_active: boolean;
  created_at: string;
  last_used_at: string | null;
}

// GET /api/admin/certificates
export interface ServerCertificateList {
  certificates: ServerCertificate[];
  total: number;
}

// POST /api/admin/certificates body
export interface UploadCertificateInput {
  name: string;
  // `.pfx` in base64
  pfx: string;
  password: string;
  allowed_subjects: string[];
  // Entity UUID or slug
  tenant_id?: string;
  // Test-only certificate; requires tenant_id
  is_test?: boolean;
  // Asked on every signature with it; the API stores only its hash
  certificate_key: string;
}

// GET /api/admin/certificates filters
export interface CertificateListFilter {
  tenantId?: string;
  isTest?: boolean;
}

// PATCH /api/admin/certificates/{id} body
export interface UpdateCertificateInput {
  name?: string;
  allowed_subjects?: string[];
  is_active?: boolean;
  // null = global Zitadel
  tenant_id?: string | null;
  // Requires an entity
  is_test?: boolean;
  // New key; also unlocks it
  certificate_key?: string;
}

// Raw edit form as the dialog holds it
export interface EditCertificateForm {
  name: string;
  subjects: string;
  active: boolean;
  // Entity id ('' = none)
  tenantId: string;
  // "Solo pruebas"; ignored without an entity
  isTest: boolean;
  // Empty = keeps the one it has
  newKey: NewKey;
}

// A new key and its confirmation
export interface NewKey {
  key: string;
  repeated: string;
}

// Key typed for a run of several signatures
export interface HeldKey {
  key?: string;
}

// `error`: why the last key was refused
export interface CertificateKeyPrompt {
  error: string | null;
}

export interface CertificateKeyDialogProps {
  prompt: CertificateKeyPrompt | null;
  confirm: (key: string) => void;
  cancel: () => void;
}

export interface UseCertificateKeyResult {
  // Signs asking for the key when the certificate has one; null = cancelled
  run: <T>(attempt: (key?: string) => Promise<ActionResult<T>>, held?: HeldKey) => Promise<ActionResult<T> | null>;
  dialog: CertificateKeyDialogProps;
}

export interface CertificateKeyFieldsProps {
  id: string;
  label?: string;
  value: NewKey;
  onChange: (value: NewKey) => void;
  error?: string | null;
  hint?: string;
  disabled?: boolean;
}

export interface NewCertificateKeyDialogProps {
  // Certificates it will protect
  count: number;
  // How many of them take the place of a current one
  replacing?: number;
  open: boolean;
  onConfirm: (key: string) => void;
  onCancel: () => void;
}

// Upload state of one row of the bulk dialog
export type UploadRowStatus = 'pending' | 'uploading' | 'uploaded' | 'error';

// One .pfx waiting in the upload dialog; the bytes and password live only while the dialog is open
export interface UploadRow {
  id: string;
  file: PickedFile;
  name: string;
  // Per-row password; empty means "use the shared one" when that toggle is on
  password: string;
  status: UploadRowStatus;
  // API (or validation) message when status is 'error'
  error: string | null;
}

// Editable fields of a row
export type UploadRowPatch = Partial<Pick<UploadRow, 'name' | 'password'>>;

// "Misma contraseña para todos" toggle and its value
export interface SharedPassword {
  enabled: boolean;
  value: string;
}

export interface UploadSummary {
  total: number;
  pending: number;
  uploading: number;
  uploaded: number;
  failed: number;
}

// Rows added from a pick or a drop, and how many files were skipped
export interface AddFilesResult {
  rows: UploadRow[];
  ignored: number;
  duplicates: number;
}

export interface UseUploadCertificateResult {
  rows: UploadRow[];
  summary: UploadSummary;
  busy: boolean;
  // Notice about skipped files (not .pfx/.p12 or already in the list)
  notice: string | null;
  shared: SharedPassword;
  setShared: (patch: Partial<SharedPassword>) => void;
  // Allowed users applied to every certificate of the batch, one per line
  subjects: string;
  setSubjects: (text: string) => void;
  // Entity applied to every certificate of the batch ('' = none)
  tenantId: string;
  setTenantId: (id: string) => void;
  // "Solo pruebas" for the whole batch; only with an entity
  isTest: boolean;
  setIsTest: (value: boolean) => void;
  // Key for every certificate of the batch
  newKey: NewKey;
  setNewKey: (value: NewKey) => void;
  keyError: string | null;
  // Opens the file picker (several .pfx / .p12 at once)
  pick: () => Promise<void>;
  // Adds files dropped on the dialog or picked/dropped elsewhere
  add: (files: PickedFile[]) => void;
  // Shows a message above the list (e.g. a drop with no certificate)
  setNotice: (message: string | null) => void;
  updateRow: (id: string, patch: UploadRowPatch) => void;
  removeRow: (id: string) => void;
  // Uploads every pending or failed row (at most UPLOAD_CONCURRENCY at a time); resolves with how many were uploaded
  uploadAll: () => Promise<number>;
  retryRow: (id: string) => Promise<number>;
  // Forgets rows, passwords and file bytes
  reset: () => void;
}

export interface UseUpdateCertificateResult {
  busy: boolean;
  error: string | null;
  // The entity is sent only when it differs from the certificate's
  update: (certificate: ServerCertificate, form: EditCertificateForm) => Promise<boolean>;
  reset: () => void;
}

export interface UseDeleteCertificateResult {
  // Resolves with the error message (keeps the confirm dialog open) or null
  remove: (id: string) => Promise<string | null>;
}

export type CertificateValidity = 'inactive' | 'expired' | 'expiring' | 'valid';

export interface CertificateHolderProps {
  certificate: ServerCertificate;
}

export interface CertificateValidityProps {
  certificate: ServerCertificate;
}

// Status filter of the list: every validity state or all
export type CertificateStatusFilter = 'all' | CertificateValidity;

// Use filter: every certificate, only the test ones, or only the ones for real documents
export type CertificateUseFilter = 'all' | 'test' | 'real';

export interface CertificateFilters {
  // Matches name, subject, holder or DNI (case and accents ignored)
  search: string;
  status: CertificateStatusFilter;
  // 'all', 'none' (global Zitadel) or an entity id
  tenant: string;
  use: CertificateUseFilter;
}

export type ValidityCounts = Record<CertificateValidity, number>;

// Values the upload dialog starts with (and returns to when closed)
export interface UploadDefaults {
  tenantId?: string;
  isTest?: boolean;
}

export interface UseCertificatesPageResult {
  query: ActionQueryState<ServerCertificateList>;
  // Filtered and sorted by expiry (soonest first)
  rows: ServerCertificate[];
  counts: ValidityCounts;
  filters: CertificateFilters;
  setFilter: (patch: Partial<CertificateFilters>) => void;
  // Entity name of a certificate ('' = none or unknown)
  tenantName: (c: ServerCertificate) => string;
  // Entities for the filter (empty on an API without entities)
  tenants: Tenant[];
}

export interface UploadRowItemProps {
  row: UploadRow;
  shared: SharedPassword;
  disabled: boolean;
  onChange: (id: string, patch: UploadRowPatch) => void;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
}

export interface CertificateUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploaded: () => void;
  // Prefilled entity and "Solo pruebas" (e.g. from an entity's test certificates)
  defaults?: UploadDefaults;
}

export interface TestCertificateToggleProps {
  id: string;
  tenantId: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}

export interface CertificateEditDialogProps {
  certificate: ServerCertificate | null;
  onClose: () => void;
  onSaved: () => void;
}

// ─── Entity test certificates (Certificados de prueba tab of /tenant/<slug>) ───

export interface UseMarkTestCertificateResult {
  // Resolves with an error message, or null when saved
  mark: (id: string, isTest: boolean) => Promise<string | null>;
}

// A certificate whose test flag is about to change
export interface TestCertificateMark {
  certificate: ServerCertificate;
  isTest: boolean;
}

export interface UseTestCertificatesPanelResult {
  // Flagged is_test, latest expiry first
  tests: ServerCertificate[];
  // The entity's other certificates, which can be marked as test
  others: ServerCertificate[];
  loading: boolean;
  error: ApiFailure | null;
  uploading: boolean;
  setUploading: (open: boolean) => void;
  generating: boolean;
  setGenerating: (open: boolean) => void;
  marking: TestCertificateMark | null;
  askMark: (certificate: ServerCertificate, isTest: boolean) => void;
  cancelMark: () => void;
  confirmMark: () => Promise<string | null>;
  reload: () => void;
}

export interface UseRegenerateTestCertificateResult {
  // Certificate waiting for its new key
  target: ServerCertificate | null;
  ask: (certificate: ServerCertificate) => void;
  cancel: () => void;
  // Certificate being regenerated
  busyId: string | null;
  error: string | null;
  confirm: (key: string) => Promise<void>;
}

export interface TenantCertificatesPanelProps {
  tenant: Tenant;
  // Every certificate of the entity; only the real ones (not is_test) are listed
  query: ActionQueryState<ServerCertificateList | null>;
}

export interface TestCertificatesPanelProps {
  tenant: Tenant;
  // Every certificate of the entity (GET /api/admin/certificates?tenant_id=)
  query: ActionQueryState<ServerCertificateList | null>;
  // The entity's SGD users, to generate certificates for them
  users: ActionQueryState<TenantUserList | null>;
}

// replace = has a generated one in force, which a new one replaces; covered = has an uploaded one in force; no-dni = not an 8-digit DNI
export type TestCandidateState = 'ready' | 'replace' | 'covered' | 'no-dni';

export interface TestCandidate {
  user: TenantUser;
  state: TestCandidateState;
}

export interface GenerateTestCertificatesProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenant: Tenant;
  users: ActionQueryState<TenantUserList | null>;
  // The entity's certificates, to know who already has a test one
  certificates: ServerCertificate[];
  onGenerated: () => void;
}

export interface UseGenerateTestCertificatesResult {
  // At most MAX_CANDIDATES of the found ones
  rows: TestCandidate[];
  found: number;
  total: number;
  loading: boolean;
  error: ApiFailure | null;
  search: string;
  setSearch: (text: string) => void;
  // DNIs
  chosen: ReadonlySet<string>;
  toggle: (dni: string) => void;
  // Found users who can get one (drawn or not), and how many of them are chosen
  ready: number;
  readyChosen: number;
  // Chosen users whose current certificate will be replaced
  replacing: number;
  // Chooses all of them, or none if all were chosen
  toggleReady: () => void;
  // Failure per DNI of the last run
  errors: Record<string, string>;
  busy: boolean;
  // Already processed in the current run
  done: number;
  // One certificate per chosen user, all with this key; true when every one got theirs
  generate: (key: string) => Promise<boolean>;
  reset: () => void;
}
