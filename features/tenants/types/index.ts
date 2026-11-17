import type { FormEvent } from 'react';
import type { ActionQueryState } from '@/hooks/types';
import type { ApiFailure } from '@/lib/api/types';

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
