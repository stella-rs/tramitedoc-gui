'use client';

import { useCallback, useState } from 'react';
import { updateCertificateAction } from '../actions/update-certificate';
import { keyProblem } from '../lib/certificate-key';
import { isTestChange } from '../lib/certificate-filters';
import { parseSubjects } from '../lib/subjects';
import type { EditCertificateForm, ServerCertificate, UseUpdateCertificateResult } from '../types';

// Validates the edit form and saves name, allowed users, active flag, entity, test flag and, if typed, a new key
export const useUpdateCertificate = (): UseUpdateCertificateResult => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = useCallback(async (certificate: ServerCertificate, form: EditCertificateForm): Promise<boolean> => {
    const name = form.name.trim();
    if (!name) {
      setError('El nombre es obligatorio.');
      return false;
    }
    const { key, repeated } = form.newKey;
    const badKey = key || repeated ? keyProblem(key, repeated) : null;
    if (badKey) {
      setError(badKey);
      return false;
    }
    setBusy(true);
    setError(null);
    // Only a changed entity is sent, so an API without entities never sees the field
    const tenant = form.tenantId === (certificate.tenant_id ?? '') ? {} : { tenant_id: form.tenantId || null };
    const result = await updateCertificateAction(certificate.id, { name, allowed_subjects: parseSubjects(form.subjects), is_active: form.active, ...tenant, ...isTestChange(certificate, form.tenantId, form.isTest), ...(key ? { certificate_key: key } : {}) });
    setBusy(false);
    if (!result.ok) setError(result.message);
    return result.ok;
  }, []);

  const reset = useCallback((): void => setError(null), []);
  return { busy, error, update, reset };
};
