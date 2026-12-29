'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { bytesToBase64 } from '@/lib/bytes';
import { pickFiles } from '@/lib/pick-pdf';
import type { PickedFile } from '@/lib/types';
import { uploadCertificateAction } from '../actions/upload-certificate';
import { keyProblem } from '../lib/certificate-key';
import { effectiveIsTest } from '../lib/certificate-filters';
import { parseSubjects } from '../lib/subjects';
import { UPLOAD_CONCURRENCY, addFiles, isUploadable, rowPassword, rowProblem, runPool, skippedNotice, summarize } from '../lib/upload-rows';
import type { NewKey, SharedPassword, UploadDefaults, UploadRow, UploadRowPatch, UseUploadCertificateResult } from '../types';

const DEFAULT_SHARED: SharedPassword = { enabled: true, value: '' };
const NO_KEY: NewKey = { key: '', repeated: '' };

// Bulk upload of .pfx files: one row per file, sequential-ish uploads (≤ UPLOAD_CONCURRENCY), retry of failed rows
export const useUploadCertificate = (defaults: UploadDefaults = {}): UseUploadCertificateResult => {
  const defaultTenant = defaults.tenantId ?? '';
  const defaultTest = defaults.isTest ?? false;
  const [rows, setRows] = useState<UploadRow[]>([]);
  const [shared, setSharedState] = useState<SharedPassword>(DEFAULT_SHARED);
  const [subjects, setSubjects] = useState('');
  const [newKey, setNewKeyState] = useState(NO_KEY);
  const [keyError, setKeyError] = useState<string | null>(null);
  const [tenantId, setTenantIdState] = useState(defaultTenant);
  const [isTest, setIsTestState] = useState(defaultTest);
  // Defaults that changed (another entity's dialog): start from them
  const [defaultsFor, setDefaultsFor] = useState(`${defaultTenant}|${defaultTest}`);
  if (defaultsFor !== `${defaultTenant}|${defaultTest}`) {
    setDefaultsFor(`${defaultTenant}|${defaultTest}`);
    setTenantIdState(defaultTenant);
    setIsTestState(defaultTest);
  }
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const nextId = useRef(0);
  // Bumped by reset so uploads still in flight don't write into a closed dialog
  const generation = useRef(0);

  const patchRow = useCallback((id: string, patch: Partial<UploadRow>): void => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r))), []);

  const add = useCallback(
    (files: PickedFile[]): void => {
      const result = addFiles(rows, files, () => `row-${++nextId.current}`);
      setNotice(skippedNotice(result));
      setRows((current) => [...current, ...result.rows]);
    },
    [rows],
  );

  const pick = useCallback(async (): Promise<void> => add(await pickFiles(['pfx', 'p12'], 'Certificado PKCS#12')), [add]);

  // Without an entity there are no test certificates
  const setTenantId = useCallback((id: string): void => {
    setTenantIdState(id);
    if (!id) setIsTestState(false);
  }, []);
  const setIsTest = useCallback((value: boolean): void => setIsTestState(value), []);

  const setNewKey = useCallback((value: NewKey): void => {
    setNewKeyState(value);
    setKeyError(null);
  }, []);
  const setShared = useCallback((patch: Partial<SharedPassword>): void => setSharedState((s) => ({ ...s, ...patch })), []);
  // Editing a failed row makes it pending again
  const updateRow = useCallback((id: string, patch: UploadRowPatch): void => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch, ...(r.status === 'error' ? { status: 'pending', error: null } : {}) } : r))), []);
  const removeRow = useCallback((id: string): void => setRows((rs) => rs.filter((r) => r.id !== id)), []);

  const send = useCallback(
    async (targets: UploadRow[]): Promise<number> => {
      if (!targets.length) return 0;
      const badKey = keyProblem(newKey.key, newKey.repeated);
      setKeyError(badKey);
      if (badKey) return 0;
      const gen = generation.current;
      const allowed = parseSubjects(subjects);
      let uploaded = 0;
      setBusy(true);
      await runPool(targets, UPLOAD_CONCURRENCY, async (row): Promise<void> => {
        if (gen !== generation.current) return;
        const problem = rowProblem(row);
        if (problem) return patchRow(row.id, { status: 'error', error: problem });
        patchRow(row.id, { status: 'uploading', error: null });
        const result = await uploadCertificateAction({ name: row.name.trim(), pfx: bytesToBase64(row.file.bytes), password: rowPassword(row, shared), allowed_subjects: allowed, certificate_key: newKey.key, ...(tenantId ? { tenant_id: tenantId } : {}), ...(effectiveIsTest(tenantId, isTest) ? { is_test: true } : {}) });
        if (gen !== generation.current) return;
        if (result.ok) {
          uploaded++;
          // The password is no longer needed once the API has it
          patchRow(row.id, { status: 'uploaded', password: '', error: null });
        } else {
          patchRow(row.id, { status: 'error', error: result.message });
        }
      });
      if (gen === generation.current) setBusy(false);
      return uploaded;
    },
    [patchRow, shared, subjects, newKey, tenantId, isTest],
  );

  const uploadAll = useCallback((): Promise<number> => send(rows.filter(isUploadable)), [rows, send]);
  const retryRow = useCallback((id: string): Promise<number> => send(rows.filter((r) => r.id === id && isUploadable(r))), [rows, send]);

  const reset = useCallback((): void => {
    generation.current++;
    setRows([]);
    setSharedState(DEFAULT_SHARED);
    setSubjects('');
    setNewKey(NO_KEY);
    setTenantIdState(defaultTenant);
    setIsTestState(defaultTest);
    setNotice(null);
    setBusy(false);
  }, [defaultTenant, defaultTest, setNewKey]);

  const summary = useMemo(() => summarize(rows), [rows]);
  return { rows, summary, busy, notice, shared, setShared, subjects, setSubjects, newKey, setNewKey, keyError, tenantId, setTenantId, isTest, setIsTest, pick, add, setNotice, updateRow, removeRow, uploadAll, retryRow, reset };
};
