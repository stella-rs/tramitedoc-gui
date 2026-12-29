import type { FormEvent, ReactNode, RefObject } from 'react';
import type { ActionQueryState, HashTabState } from '@/hooks/types';
import type { ApiFailure } from '@/lib/api/types';
import type { PickedFile } from '@/lib/types';
import type { Fraction, PageMode, StampLogo, StampStyle } from '@/features/profiles/types';
import type { CertificateKeyDialogProps, ServerCertificate, ServerCertificateList } from '@/features/certificates/types';
import type { AllowedDomain, ApiKey, CertificateChoice, CertificateOption, LogoCardData, PreviewDoc, ResultRow, RunSummary, SystemLogo, SystemLogoList, TestTemplate } from '@/features/systems/types';

// An entity (GORE, municipality…) with its own Zitadel; its systems and certificates belong to it
export interface Tenant {
  id: string;
  // Public 18-char [a-z0-9] identifier
  slug: string;
  name: string;
  // OIDC issuer of the entity's Zitadel, without trailing slash
  issuer: string;
  // `aud` accepted in its users' tokens (client id of its SGD app or project id)
  audiences: string[];
  // User metadata key (or claim) holding the DNI
  dni_claim: string;
  is_active: boolean;
  // «| Firma Digital» next to the logo of its firma stamps; missing in older APIs
  logo_label?: boolean;
  created_at: string;
  updated_at: string;
}

// GET /api/admin/tenants
export interface TenantList {
  tenants: Tenant[];
  total: number;
}

// POST /api/admin/tenants body
export interface CreateTenantInput {
  name: string;
  issuer: string;
  audiences: string[];
  dni_claim?: string;
}

// PATCH /api/admin/tenants/{ref} body
export interface UpdateTenantInput extends Partial<CreateTenantInput> {
  is_active?: boolean;
  logo_label?: boolean;
}

// Raw form as the dialog holds it
export interface TenantFormValues {
  name: string;
  issuer: string;
  // One audience per line (commas also accepted)
  audiences: string;
  dniClaim: string;
  active: boolean;
}

export interface UseCreateTenantResult {
  busy: boolean;
  error: string | null;
  createTenant: (input: CreateTenantInput) => Promise<Tenant | null>;
  clearError: () => void;
}

export interface UseUpdateTenantResult {
  busy: boolean;
  error: string | null;
  updateTenant: (id: string, input: UpdateTenantInput) => Promise<boolean>;
  clearError: () => void;
  // Same, resolving with the error message or null
  updateTenantResult: (id: string, input: UpdateTenantInput) => Promise<string | null>;
}

export interface UseDeleteTenantResult {
  // Resolves with the error message (keeps the confirm dialog open) or null
  remove: (id: string) => Promise<string | null>;
}

export interface UseTenantFormResult {
  values: TenantFormValues;
  setValues: (changes: Partial<TenantFormValues>) => void;
  busy: boolean;
  error: string | null;
  submit: (e: FormEvent) => Promise<void>;
}

export interface UseTenantsPageResult {
  query: ActionQueryState<TenantList>;
  // Filtered by the search, by name
  rows: Tenant[];
  search: string;
  setSearch: (value: string) => void;
  // Load error, in words when the API predates entities (404)
  error: ApiFailure | string | null;
}

// Entities to pick from in other modules (systems, certificates); `available` is false on an API without entities
export interface UseTenantOptionsResult {
  tenants: Tenant[];
  loading: boolean;
  available: boolean;
  // Entity name for an id ('' when unknown or none)
  nameOf: (id: string | null | undefined) => string;
}

export interface TenantDialogProps {
  open: boolean;
  // null = new entity
  tenant: Tenant | null;
  onClose: () => void;
  onSaved: () => void;
}

export interface TenantSelectProps {
  id?: string;
  // Entity id; '' = none (global Zitadel)
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

export interface TenantsHelpProps {
  className?: string;
}

// ─── Entity samples (GET/POST /api/admin/tenants/{ref}/samples): PDFs of the entity ───

export interface TenantSample {
  id: string;
  tenant_id: string;
  name: string;
  description: string | null;
  filename: string;
  pages: number;
  size_bytes: number;
  sha256: string;
  // The stamp it is signed with; null = firma
  stamp_style: StampStyle | null;
  // SGD document type the PDF was generated for (one sample per type); null = a free sample
  doc_type_code?: string | null;
  created_at: string;
  updated_at: string;
}

export interface TenantSampleList {
  samples: TenantSample[];
  total: number;
}

export interface TenantSamplePdf extends TenantSample {
  pdf_base64: string;
}

// ─── SGD users of an entity ───

// An active SGD user: only DNI and name travel
export interface TenantUser {
  dni: string;
  full_name: string;
  // Last time the name changed
  updated_at: string;
}

// GET /api/admin/tenants/{ref}/users
export interface TenantUserList {
  users: TenantUser[];
  total: number;
}

export interface TenantUserRow {
  user: TenantUser;
  certificates: ServerCertificate[];
}

export interface TenantUsersProps {
  users: ActionQueryState<TenantUserList | null>;
  certificates: ActionQueryState<ServerCertificateList | null>;
}

export interface UseTenantUsersResult {
  // At most MAX_USER_ROWS of the found ones
  rows: TenantUserRow[];
  found: number;
  total: number;
  search: string;
  setSearch: (text: string) => void;
  loading: boolean;
  // The API has no users route (404)
  outdated: boolean;
  error: ApiFailure | null;
}

// ─── Entity detail page ───

export type TenantTab = 'summary' | 'sgd' | 'users' | 'certificates' | 'logos' | 'templates' | 'stamps' | 'test-certificates' | 'tests';

export interface UseTenantDetailPageResult {
  slug: string;
  tenant: Tenant | undefined;
  loading: boolean;
  error: ApiFailure | string | null;
  notFound: boolean;
  reloadAll: () => void;
  reloadTenants: () => void;
  tab: TenantTab;
  setTab: HashTabState<TenantTab>['setTab'];
  // The entity's SGD credentials (API keys with its tenant_id), newest first
  systems: ApiKey[];
  systemsLoading: boolean;
  reloadSystems: () => void;
  samples: ActionQueryState<TenantSampleList | null>;
  // The SGD catalog with each type's template and guide
  documentTypes: ActionQueryState<DocumentTypeList | null>;
  testsVersion: string;
  logos: ActionQueryState<SystemLogoList | null>;
  // Every certificate of the entity: the real ones feed Certificados, the test ones Certificados de prueba
  certificates: ActionQueryState<ServerCertificateList | null>;
  users: ActionQueryState<TenantUserList | null>;
  // What each SGD credential last reported ([] = never, or an API without sync)
  sgdReports: SgdReport[];
  // The institution's logo, .docx templates and test certificates; null while unknown
  institution: InstitutionLogo | null;
  templateCount: number | null;
  testCertificateCount: number | null;
  tabCounts: Partial<Record<TenantTab, string>>;
  editing: boolean;
  setEditing: (open: boolean) => void;
}

export interface TenantTestRow {
  template: TestTemplate;
  name: string;
  stampLabel: string;
}

export interface UseTenantTestsResult {
  keyDialog: CertificateKeyDialogProps;
  systemOptions: ApiKey[];
  systemId: string;
  setSystemId: (id: string) => void;
  certificateOptions: CertificateOption[];
  certificateChoice: CertificateChoice;
  setCertificateChoice: (value: CertificateChoice) => void;
  includeBuiltin: boolean;
  setIncludeBuiltin: (value: boolean) => void;
  // What "Ejecutar" signs, each with its guide
  plan: TenantTestRow[];
  loading: boolean;
  error: ApiFailure | null;
  results: ResultRow[];
  summary: RunSummary;
  progress: { done: number; total: number } | null;
  busy: boolean;
  canRun: boolean;
  run: () => void;
  stop: () => void;
  clearResults: () => void;
  preview: PreviewDoc | null;
  previewResult: (row: ResultRow) => void;
  closePreview: () => void;
  downloadResult: (row: ResultRow) => void;
}

export interface UseDeleteSampleResult {
  remove: (tenantRef: string, sampleId: string) => Promise<string | null>;
}

// ─── Entity detail components ───

export interface TenantHeaderProps {
  tenant: Tenant;
  loading: boolean;
  onReload: () => void;
  onEdit: () => void;
}

export interface TenantNotFoundProps {
  slug: string;
}

export interface TenantOverviewProps {
  tenant: Tenant;
  // SGD credentials
  systems: ApiKey[];
  systemsLoading: boolean;
  templateCount: number | null;
  testCertificateCount: number | null;
  institution: InstitutionLogo | null;
  sgdReports: SgdReport[];
  onTab: (tab: TenantTab) => void;
}

export interface TenantLogosProps {
  tenant: Tenant;
  logos: ActionQueryState<SystemLogoList | null>;
  // After changing the entity's own data (the label option)
  onTenantChanged: () => void;
}

export interface InstitutionLogo {
  logo: SystemLogo | null;
  // Every stamp kind has that same image
  uniform: boolean;
}

export interface UseUploadTenantLogoResult {
  // Resolves with an error message, or null when stored
  upload: (id: string, pngBase64: string) => Promise<string | null>;
}

export interface UseDeleteTenantLogoResult {
  // Resolves with an error message, or null when deleted
  remove: (id: string) => Promise<string | null>;
}

export interface UseTenantLogosResult {
  card: LogoCardData;
  // Logos uploaded per stamp before: not all the same
  mixed: boolean;
  loading: boolean;
  loaded: boolean;
  // The API has no entity logos (404)
  outdated: boolean;
  error: ApiFailure | null;
  // Why the logo can't be changed, or null
  locked: string | null;
  // Opens the picker, or uploads `given` (a dropped PNG)
  upload: (given?: PickedFile) => void;
  reject: (message: string) => void;
  // Stores the shown logo for every stamp
  useForAll: () => void;
  label: { value: boolean | undefined; busy: boolean; error: string | null; set: (on: boolean) => void };
  deleting: boolean;
  setDeleting: (open: boolean) => void;
  confirmDelete: () => Promise<string | null>;
}

export interface StampPreviewsProps {
  logo: StampLogo;
  label: boolean;
}

export interface TenantTestsProps {
  tenant: Tenant;
  systems: ApiKey[];
  // Changes with the entity's templates, guides and old test PDFs (the tab stays mounted while hidden)
  version: string;
  // Opens the SGD tab to create the credential
  onCreateSgd: () => void;
}

// ─── SGD tab: the entity's SGD credentials ───

export interface UseTenantSgdResult {
  keys: ApiKey[];
  // The credential "En uso" (newest that can sign)
  currentId: string | null;
  creating: boolean;
  setCreating: (open: boolean) => void;
  editing: ApiKey | null;
  setEditing: (key: ApiKey | null) => void;
  domainsOf: ApiKey | null;
  setDomainsOf: (key: ApiKey | null) => void;
  // Closing the domains dialog reloads the credentials
  closeDomains: () => void;
  revoking: ApiKey | null;
  setRevoking: (key: ApiKey | null) => void;
  confirmRevoke: () => Promise<string | null>;
}

export interface UseSgdKeyCardResult {
  domains: AllowedDomain[] | null;
  // Kinds with a logo of the key itself (they replace the entity's); null while unknown
  ownLogoCount: number | null;
  clearingLogos: boolean;
  setClearingLogos: (open: boolean) => void;
  // Deletes the key's own logos so the entity's apply; resolves with an error message or null
  clearOwnLogos: () => Promise<string | null>;
}

export interface TenantSgdProps {
  tenant: Tenant;
  keys: ApiKey[];
  loading: boolean;
  onChanged: () => void;
  // Latest sync report of each credential (GET sgd-status), newest first
  reports: SgdReport[];
}

export interface SgdKeyCardProps {
  apiKey: ApiKey;
  current: boolean;
  report: SgdReport | undefined;
  onEdit: () => void;
  onDomains: () => void;
  onRevoke: () => void;
}

export interface SgdStatusCardProps {
  keys: ApiKey[];
  reports: SgdReport[];
  loading: boolean;
  onManage: () => void;
}

// ─── SGD ↔ tramitedoc sync (GET /api/admin/tenants/{ref}/sgd-status) ───

// What one SGD credential last reported about its installation
export interface SgdReport {
  key_id: string;
  key_name: string;
  version: string;
  app_url: string;
  // Health of the SGD's integrations: booleans, strings or objects (templates: { with_template, total })
  checks: Record<string, unknown>;
  remote_ip: string;
  reported_at: string;
}

export interface SgdStatusList {
  // Newest first; [] when the SGD never reported
  systems: SgdReport[];
}

// 'synced' < 26 h, 'stale' older, 'never' no report
export type SgdSyncState = 'synced' | 'stale' | 'never';

// One check of the SGD report, ready to list
export interface SgdCheckRow {
  key: string;
  label: string;
  // ok / warning icon for booleans and templates; info for any other value
  tone: 'ok' | 'warning' | 'info';
  value: string;
}

export interface SgdSyncBadgeProps {
  state: SgdSyncState;
}

export interface SgdSyncDetailsProps {
  report: SgdReport | undefined;
}

// ─── SGD templates (GET /api/admin/tenants/{ref}/document-types) ───

// A .docx template stored in tramitedoc for one document type
export interface TemplateMeta {
  // Present in orphans (and harmless elsewhere)
  code?: string;
  sha256: string;
  size_bytes: number;
  filename: string;
  // 'console': uploaded here; 'sgd': imported from the SGD
  source: 'console' | 'sgd';
  updated_at: string;
}

export interface TemplateFile extends TemplateMeta {
  docx_base64: string;
}

// One document type of the SGD catalog, with its template and guide
export interface DocumentType {
  code: string;
  name: string;
  group: string;
  active: boolean;
  // Hash of the template the SGD has ('' / null = none)
  sgd_template_sha256: string | null;
  template: TemplateMeta | null;
  in_sync: boolean;
  guide: TypeGuide | null;
  // The PDF uploaded to test-sign it; null = the one made from its .docx
  pdf: TypePdfMeta | null;
}

export interface TypePdfMeta {
  filename: string;
  pages: number;
  size_bytes: number;
  sha256: string;
  updated_at: string;
}

// The stamp a type is test-signed with
export interface TypeGuide {
  stamp_style: StampStyle | null;
}

export interface TypeGuideResult {
  guide: TypeGuide | null;
}

export interface UsePutTypeGuideResult {
  // Resolves with an error message, or null on success
  save: (tenantRef: string, code: string, guide: StampStyle) => Promise<string | null>;
}

export interface TemplatePdfFile {
  code: string;
  filename: string;
  pages: number;
  // The .docx version it was made from; null = uploaded
  docx_sha256: string | null;
  pdf_base64: string;
}

export interface DocumentTypeList {
  types: DocumentType[];
  // Templates whose code is no longer in the SGD catalog
  orphans: TemplateMeta[];
  // null (and no types) = the SGD never sent its catalog
  catalog_updated_at: string | null;
}

export type TemplateSyncState = 'synced' | 'pending' | 'sgd_only' | 'none';

export interface UseTemplateFileMutationResult {
  // Resolves with an error message, or null on success
  run: (tenantRef: string, code: string, file?: PickedFile) => Promise<string | null>;
}

export interface TemplateRow {
  type: DocumentType;
  sync: TemplateSyncState;
  guide: StampStyle;
  busy: boolean;
  error: string | null;
  pdfBusy: boolean;
  pdfError: string | null;
  result: ResultRow | null;
}

export interface UseLoadTypePdfResult {
  // Resolves with the document, or an error message
  load: (tenantRef: string, code: string, title: string) => Promise<PreviewDoc | string>;
}

export interface UseTenantTemplatesResult {
  keyDialog: CertificateKeyDialogProps;
  loading: boolean;
  loaded: boolean;
  // The API has no document types yet (404)
  outdated: boolean;
  error: ApiFailure | null;
  // The SGD never sent its catalog
  emptyCatalog: boolean;
  catalogUpdatedAt: string | null;
  rows: TemplateRow[];
  orphans: TemplateMeta[];
  // Test PDFs without document type: only to delete them
  oldSamples: TenantSample[];
  uploadDocx: (code: string, given?: PickedFile) => void;
  rejectDocx: (code: string, message: string) => void;
  downloadDocx: (code: string) => void;
  askDeleteDocx: (code: string) => void;
  deletingDocx: string | null;
  // The .docx shown in the preview dialog
  docxPreview: TemplatePreviewTarget | null;
  previewDocx: (target: TemplatePreviewTarget) => void;
  closeDocxPreview: () => void;
  cancelDeleteDocx: () => void;
  confirmDeleteDocx: () => Promise<string | null>;
  askDeleteSample: (sample: TenantSample) => void;
  deletingSample: TenantSample | null;
  cancelDeleteSample: () => void;
  confirmDeleteSample: () => Promise<string | null>;
  setGuide: (code: string, guide: StampStyle) => void;
  uploadPdf: (code: string, given?: PickedFile) => void;
  rejectPdf: (code: string, message: string) => void;
  viewPdf: (code: string) => void;
  askDeletePdf: (code: string) => void;
  deletingPdf: DocumentType | null;
  cancelDeletePdf: () => void;
  confirmDeletePdf: () => Promise<string | null>;
  preview: PreviewDoc | null;
  closePreview: () => void;
  // "Probar": signs the type's PDF with its guide, as the SGD in use
  canTest: boolean;
  testHint: string | null;
  test: (code: string) => void;
  // The run shown in the result dialog (null = closed)
  shownResult: ResultRow | null;
  showResult: (code: string) => void;
  closeResult: () => void;
  downloadResult: (row: ResultRow) => void;
}

export interface TenantTemplatesProps {
  tenant: Tenant;
  types: ActionQueryState<DocumentTypeList | null>;
  samples: ActionQueryState<TenantSampleList | null>;
  systems: ApiKey[];
}

export interface TemplateDocxCellProps {
  row: TemplateRow;
  onUpload: (given?: PickedFile) => void;
  onReject: (message: string) => void;
  onDownload: () => void;
  onDelete: () => void;
}

export interface TemplatePdfCellProps {
  row: TemplateRow;
  onUpload: (given?: PickedFile) => void;
  onReject: (message: string) => void;
  onView: () => void;
  onDelete: () => void;
}

export interface TestSignDialogProps {
  // null = closed
  row: ResultRow | null;
  onClose: () => void;
  onDownload: (row: ResultRow) => void;
}

export interface TypeGuideCellProps {
  row: TemplateRow;
  onChange: (guide: StampStyle) => void;
}

export interface TemplatePreviewTarget {
  code: string;
  title: string;
  filename: string;
}

export interface TemplatePreviewDialogProps {
  tenantRef: string;
  // null = closed
  target: TemplatePreviewTarget | null;
  onClose: () => void;
}

export interface TemplatePreviewBodyProps {
  tenantRef: string;
  code: string;
}

export type TemplateThumbnailSize = 'list' | 'card';

// Controls of a document type, shared by its row and its card
export interface TemplateRowParts {
  thumbnail: (size: TemplateThumbnailSize) => ReactNode;
  docx: ReactNode;
  pdf: ReactNode;
  guide: ReactNode;
  test: ReactNode;
}

export interface TemplateCardProps {
  row: TemplateRow;
  parts: TemplateRowParts;
}

export interface TemplateThumbnailProps {
  size: TemplateThumbnailSize;
  tenantRef: string;
  code: string | undefined;
  // null = the type has no .docx yet
  template: TemplateMeta | null;
  label: string;
  onOpen: () => void;
}

export interface TemplateThumbnailPageProps {
  tenantRef: string;
  code: string;
  // Changes when the .docx is replaced
  sha256: string;
  size: TemplateThumbnailSize;
}

export interface DocxThumbnailProps {
  bytes: Uint8Array;
  size: TemplateThumbnailSize;
}

export interface DocxViewProps {
  bytes: Uint8Array;
}

export interface UseDocxViewResult {
  // Element whose shadow root holds the drawn document
  hostRef: RefObject<HTMLDivElement | null>;
  status: 'rendering' | 'ready' | 'failed';
}

export interface TemplateSyncBadgeProps {
  state: TemplateSyncState;
}

// Fixed stamp position of a document type and style (GET /api/admin/tenants/{ref}/stamps); the SGD edits the same rows
export interface DocTypeStamp {
  code: string;
  stamp_style: StampStyle;
  page_mode: PageMode;
  // 1-based pages when page_mode is "list"
  pages: number[];
  // Page fractions from the top-left corner (left edge and top edge of the stamp); 0,0 = the engine default
  stamp_x: number;
  stamp_y: number;
  // The signing request cannot change the position or the pages
  locked: boolean;
  version: number;
  // "console:<sub>" or "sgd:<key id>"
  updated_by: string;
  updated_at: string;
}

export interface DocTypeStampList {
  stamps: DocTypeStamp[];
}

// PUT body; without `version` it creates or overwrites
export interface PutDocTypeStampInput {
  page_mode: PageMode;
  pages?: number[];
  stamp_x: number;
  stamp_y: number;
  locked: boolean;
  version?: number;
}

// One stamp of the dialog as it holds it
export interface StampFormValues {
  // Has a position of its own; without it the stamp goes where the SGD asks or at the default one
  own: boolean;
  code: string;
  style: StampStyle;
  pageMode: PageMode;
  // "1, 3-5" when pageMode is "list"
  pages: string;
  position: Fraction;
  locked: boolean;
}

export interface UseDeleteDocTypeStampResult {
  // Resolves with the error message or null
  run: (ref: string, code: string, style: StampStyle) => Promise<string | null>;
}

// A document type with its own positions by style
export interface TypeStampsRow {
  code: string;
  // Catalog name of the type ('' if it left the SGD catalog)
  typeName: string;
  // The SGD has a template or PDF of it to place the stamp over
  hasPdf: boolean;
  stamps: Partial<Record<StampStyle, DocTypeStamp>>;
}

export interface TypeStampsFormInput {
  tenant: Tenant;
  row: TypeStampsRow;
  initialStyle: StampStyle;
  onChanged: () => void;
  onTenantChanged: () => void;
  onClose: () => void;
}

export interface UseTypeStampsFormResult {
  // Style shown
  style: StampStyle;
  setStyle: (style: StampStyle) => void;
  drafts: Record<StampStyle, StampFormValues>;
  // The shown style's draft
  values: StampFormValues;
  setValues: (changes: Partial<StampFormValues>) => void;
  // The entity's «| Firma Digital» option, for all its documents
  label: boolean;
  setLabel: (on: boolean) => void;
  busy: boolean;
  error: string | null;
  // The row changed elsewhere since it was read: reload before saving again
  conflict: boolean;
  submit: (e: FormEvent) => Promise<void>;
}

export interface UseTenantStampsResult {
  outdated: boolean;
  loading: boolean;
  error: ApiFailure | null;
  rows: TypeStampsRow[];
  emptyCatalog: boolean;
  // The entity's logo for each stamp; missing while it loads or without one
  logos: Partial<Record<StampStyle, StampLogo>>;
  // Open dialog; null = closed
  dialog: { row: TypeStampsRow; style: StampStyle } | null;
  open: (row: TypeStampsRow, style: StampStyle) => void;
  closeDialog: () => void;
  reload: () => void;
}

export interface TenantStampsProps {
  tenant: Tenant;
  types: ActionQueryState<DocumentTypeList | null>;
  logos: ActionQueryState<SystemLogoList | null>;
  // After changing the entity's label option
  onTenantChanged: () => void;
}

export interface StampDialogProps extends TypeStampsFormInput {
  logos: UseTenantStampsResult['logos'];
}

export interface StampCellProps {
  stamp: DocTypeStamp | undefined;
  style: StampStyle;
  onOpen: () => void;
}

export interface UseTypeSamplePdfResult {
  loading: boolean;
  pdf: Pick<PickedFile, 'name' | 'bytes'> | null;
  // Why the type's PDF could not be loaded
  error: string | null;
}
