'use client';

import { useCallback, useState, type FormEvent } from 'react';
import { EMPTY_TENANT_FORM, tenantFormProblem, tenantToForm, toCreateTenantInput, toUpdateTenantInput } from '../lib/tenant-form';
import type { Tenant, TenantFormValues, UseTenantFormResult } from '../types';
import { useCreateTenant } from './use-create-tenant';
import { useUpdateTenant } from './use-update-tenant';

const fromTenant = (tenant: Tenant | null): TenantFormValues => (tenant ? tenantToForm(tenant) : EMPTY_TENANT_FORM);

// Create (tenant = null) or edit form of an entity; `openKey` changes whenever the dialog opens
export const useTenantForm = (tenant: Tenant | null, openKey: boolean, onSaved: () => void): UseTenantFormResult => {
  const create = useCreateTenant();
  const update = useUpdateTenant();
  const [values, setAll] = useState<TenantFormValues>(() => fromTenant(tenant));
  const [localError, setLocalError] = useState<string | null>(null);
  const [formFor, setFormFor] = useState<{ tenant: Tenant | null; open: boolean }>({ tenant, open: openKey });

  // Another entity (or the dialog reopened): start over from its current values
  if (formFor.tenant !== tenant || formFor.open !== openKey) {
    setFormFor({ tenant, open: openKey });
    setAll(fromTenant(tenant));
    setLocalError(null);
    create.clearError();
    update.clearError();
  }

  const setValues = useCallback((changes: Partial<TenantFormValues>): void => setAll((cur) => ({ ...cur, ...changes })), []);

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const problem = tenantFormProblem(values);
    setLocalError(problem);
    if (problem) return;
    const saved = tenant ? await update.updateTenant(tenant.id, toUpdateTenantInput(values)) : !!(await create.createTenant(toCreateTenantInput(values)));
    if (saved) onSaved();
  };

  return { values, setValues, busy: create.busy || update.busy, error: localError ?? create.error ?? update.error, submit };
};
