import type { FormEvent } from 'react';
import type { ActionQueryState, HashTabState } from '@/hooks/types';
import type { ApiFailure } from '@/lib/api/types';
import type { PickedFile } from '@/lib/types';
import type { Fraction, PageMode, StampStyle } from '@/features/profiles/types';
import type { ServerCertificateList } from '@/features/certificates/types';
import type { AllowedDomain, ApiKey, CertificateChoice, CertificateOption, PreviewDoc, ResultRow, RunSummary, SystemLogoList, SystemProfile, SystemProfileList, TemplatePdf, TestTemplate } from '@/features/systems/types';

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

// ─── Entity samples (GET/POST /api/admin/tenants/{ref}/samples): PDFs made from the entity's SGD templates ───

export interface TenantSample {
  id: string;
  tenant_id: string;
  name: string;
  description: string | null;
  filename: string;
  pages: number;
  size_bytes: number;
  sha256: string;
  // Linked guide: a signing profile (global or of one of the entity's systems) or a stamp style; both null = none
  profile_id: string | null;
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

export interface CreateSampleInput {
  name: string;
  description?: string;
  pdf_base64: string;
  filename?: string;
  profile_id?: string;
  stamp_style?: StampStyle;
  // SGD document type (must be in its catalog: 422; one sample per type: 409)
  doc_type_code?: string;
}

export interface UpdateSampleInput {
  name?: string;
  description?: string;
  // null clears the link
  profile_id?: string | null;
  stamp_style?: StampStyle | null;
  // null unlinks the sample from its document type
  doc_type_code?: string | null;
}

// Guide select value: '' (none), 'profile:<id>' or 'style:<stamp style>'
export type GuideValue = string;

export interface GuideOption {
  value: GuideValue;
  label: string;
}

export interface GuideOptionGroup {
  label: string;
  options: GuideOption[];
}

// Raw sample form as the dialog holds it
export interface SampleFormValues {
  name: string;
  description: string;
  guide: GuideValue;
}

// ─── Entity detail page ───

export type TenantTab = 'resumen' | 'sgd' | 'certificados' | 'logos' | 'plantillas' | 'sellos' | 'certificados-prueba' | 'pruebas';

export interface UseTenantDetailPageResult {
  slug: string;
  tenant: Tenant | undefined;
  loading: boolean;
  error: ApiFailure | string | null;
  notFound: boolean;
  reloadAll: () => void;
  tab: TenantTab;
  setTab: HashTabState<TenantTab>['setTab'];
  // The entity's SGD credentials (API keys with its tenant_id), newest first
  systems: ApiKey[];
  systemsLoading: boolean;
  reloadSystems: () => void;
  profiles: ActionQueryState<SystemProfileList>;
  samples: ActionQueryState<TenantSampleList | null>;
  // The SGD catalog with each type's template, test PDF and guide
  documentTypes: ActionQueryState<DocumentTypeList | null>;
  // Document type name of each linked sample id (Pruebas tab)
  sampleTypeNames: Map<string, string>;
  logos: ActionQueryState<SystemLogoList | null>;
  // Every certificate of the entity: the real ones feed Certificados, the test ones Certificados de prueba
  certificates: ActionQueryState<ServerCertificateList | null>;
  // What each SGD credential last reported ([] = never, or an API without sync)
  sgdReports: SgdReport[];
  // Uploaded logos / known kinds, samples and test certificates; null while unknown
  logoCount: number | null;
  sampleCount: number | null;
  testCertificateCount: number | null;
  tabCounts: Partial<Record<TenantTab, string>>;
  editing: boolean;
  setEditing: (open: boolean) => void;
}

export interface UseSampleFormResult {
  values: SampleFormValues;
  setValues: (changes: Partial<SampleFormValues>) => void;
  // Create only: the PDF picked or dropped
  file: PickedFile | null;
  pick: () => Promise<void>;
  setFile: (file: PickedFile) => void;
  busy: boolean;
  error: string | null;
  setError: (message: string | null) => void;
  submit: (e: FormEvent) => Promise<void>;
}

export interface TenantTestRow {
  template: TestTemplate;
  // The sample's SGD document type when linked, else its own name
  name: string;
  guideLabel: string;
}

export interface UseTenantTestsResult {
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

export interface UseSampleMutationResult {
  busy: boolean;
  error: string | null;
  clearError: () => void;
}

export interface UseCreateSampleResult extends UseSampleMutationResult {
  create: (tenantRef: string, input: CreateSampleInput) => Promise<boolean>;
}

export interface UseUpdateSampleResult extends UseSampleMutationResult {
  update: (tenantRef: string, sampleId: string, input: UpdateSampleInput) => Promise<boolean>;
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
  sampleCount: number | null;
  testCertificateCount: number | null;
  logoCount: number | null;
  sgdReports: SgdReport[];
  onTab: (tab: TenantTab) => void;
}

export interface TenantLogosProps {
  tenant: Tenant;
  logos: ActionQueryState<SystemLogoList | null>;
}

export interface SampleDialogProps {
  tenant: Tenant;
  open: boolean;
  // null = upload a new sample
  sample: TenantSample | null;
  // New sample for this SGD document type (its name is the default)
  docType?: Pick<DocumentType, 'code' | 'name'> | null;
  guideGroups: GuideOptionGroup[];
  onClose: () => void;
  onSaved: () => void;
}

export interface GuideSelectProps {
  id: string;
  value: GuideValue;
  groups: GuideOptionGroup[];
  onChange: (value: GuideValue) => void;
  disabled?: boolean;
}

export interface TenantTestsProps {
  tenant: Tenant;
  systems: ApiKey[];
  profiles: SystemProfile[];
  // Opens the SGD tab to create the credential
  onCreateSgd: () => void;
  // Document type name of each linked sample id
  typeNames: Map<string, string>;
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

// One document type of the SGD catalog, with its template, test PDF and guide
export interface DocumentType {
  code: string;
  name: string;
  group: string;
  active: boolean;
  // Hash of the template the SGD has ('' / null = none)
  sgd_template_sha256: string | null;
  template: TemplateMeta | null;
  in_sync: boolean;
  sample: TenantSample | null;
  guide: { profile_id: string | null; profile_name: string | null; stamp_style: StampStyle | null } | null;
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
  // The type's test PDF (from the samples list, fresher than the catalog's copy)
  sample: TenantSample | null;
  pdf: TemplatePdf | undefined;
  guide: GuideValue;
  busy: boolean;
  error: string | null;
  result: ResultRow | null;
}

export interface UseTenantTemplatesResult {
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
  // Samples without a document type, and the types they can still be linked to
  freeSamples: TenantSample[];
  linkableTypes: DocumentType[];
  guideGroups: GuideOptionGroup[];
  uploadDocx: (code: string, given?: PickedFile) => void;
  rejectDocx: (code: string, message: string) => void;
  downloadDocx: (code: string) => void;
  askDeleteDocx: (code: string) => void;
  deletingDocx: string | null;
  cancelDeleteDocx: () => void;
  confirmDeleteDocx: () => Promise<string | null>;
  // Test PDF dialog: a new one for a type, or editing one
  dialog: { sample: TenantSample | null; docType: Pick<DocumentType, 'code' | 'name'> | null } | null;
  openPdfDialog: (type: DocumentType, sample: TenantSample | null) => void;
  closePdfDialog: () => void;
  askDeleteSample: (sample: TenantSample) => void;
  deletingSample: TenantSample | null;
  cancelDeleteSample: () => void;
  confirmDeleteSample: () => Promise<string | null>;
  setGuide: (code: string, guide: GuideValue) => void;
  linkSample: (sampleId: string, code: string) => void;
  linkError: string | null;
  preview: PreviewDoc | null;
  previewSample: (row: TemplateRow) => void;
  closePreview: () => void;
  // "Probar": signs the type's PDF with its guide as the SGD in use
  canTest: boolean;
  testHint: string | null;
  test: (code: string) => void;
  previewResult: (row: ResultRow) => void;
  downloadResult: (row: ResultRow) => void;
  reload: () => void;
}

export interface TenantTemplatesProps {
  tenant: Tenant;
  types: ActionQueryState<DocumentTypeList | null>;
  samples: ActionQueryState<TenantSampleList | null>;
  profiles: SystemProfile[];
  systems: ApiKey[];
}

export interface TemplateDocxCellProps {
  row: TemplateRow;
  onUpload: (given?: PickedFile) => void;
  onReject: (message: string) => void;
  onDownload: () => void;
  onDelete: () => void;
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

// The stamp dialog as it holds it
export interface StampFormValues {
  code: string;
  style: StampStyle;
  pageMode: PageMode;
  // "1, 3-5" when pageMode is "list"
  pages: string;
  position: Fraction;
  locked: boolean;
}

export interface StampRow {
  stamp: DocTypeStamp;
  // Catalog name of the type ('' if it left the SGD catalog)
  typeName: string;
}

export interface UseDeleteDocTypeStampResult {
  // Resolves with the error message or null
  run: (ref: string, code: string, style: StampStyle) => Promise<string | null>;
}

export interface UseStampFormResult {
  values: StampFormValues;
  setValues: (changes: Partial<StampFormValues>) => void;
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
  rows: StampRow[];
  types: DocumentType[];
  emptyCatalog: boolean;
  // Open dialog: null = closed; stamp null = new
  dialog: { stamp: DocTypeStamp | null } | null;
  openNew: () => void;
  openEdit: (stamp: DocTypeStamp) => void;
  closeDialog: () => void;
  deleting: DocTypeStamp | null;
  askDelete: (stamp: DocTypeStamp) => void;
  cancelDelete: () => void;
  confirmDelete: () => Promise<string | null>;
  reload: () => void;
}

export interface TenantStampsProps {
  tenant: Tenant;
  types: ActionQueryState<DocumentTypeList | null>;
}

export interface StampDialogProps {
  tenant: Tenant;
  open: boolean;
  stamp: DocTypeStamp | null;
  types: DocumentType[];
  existing: DocTypeStamp[];
  onClose: () => void;
  onSaved: () => void;
}
