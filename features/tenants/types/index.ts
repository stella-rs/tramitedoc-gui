import type { FormEvent } from 'react';
import type { ActionQueryState, HashTabState } from '@/hooks/types';
import type { ApiFailure } from '@/lib/api/types';
import type { PickedFile } from '@/lib/types';
import type { StampStyle } from '@/features/profiles/types';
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
}

export interface UpdateSampleInput {
  name?: string;
  description?: string;
  // null clears the link
  profile_id?: string | null;
  stamp_style?: StampStyle | null;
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

export type TenantTab = 'resumen' | 'sgd' | 'certificados' | 'logos' | 'plantillas' | 'certificados-prueba' | 'pruebas';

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

export interface SampleRow {
  sample: TenantSample;
  pdf: TemplatePdf | undefined;
  guideLabel: string;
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

export interface UseTenantSamplesResult {
  rows: SampleRow[];
  loading: boolean;
  loaded: boolean;
  // The API has no sample endpoints (404)
  outdated: boolean;
  error: ApiFailure | null;
  guideGroups: GuideOptionGroup[];
  creating: boolean;
  setCreating: (open: boolean) => void;
  editing: TenantSample | null;
  setEditing: (sample: TenantSample | null) => void;
  deleting: TenantSample | null;
  setDeleting: (sample: TenantSample | null) => void;
  confirmDelete: () => Promise<string | null>;
  preview: PreviewDoc | null;
  openPreview: (row: SampleRow) => void;
  closePreview: () => void;
  reload: () => void;
}

export interface TenantTestRow {
  template: TestTemplate;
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

export interface TenantSamplesProps {
  tenant: Tenant;
  samples: ActionQueryState<TenantSampleList | null>;
  profiles: SystemProfile[];
  systems: ApiKey[];
}

export interface SampleDialogProps {
  tenant: Tenant;
  open: boolean;
  // null = upload a new sample
  sample: TenantSample | null;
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
