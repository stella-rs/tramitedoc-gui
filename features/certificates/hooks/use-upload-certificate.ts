'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { bytesToBase64 } from '@/lib/bytes';
import { pickFiles } from '@/lib/pick-pdf';
import type { PickedFile } from '@/lib/types';
import { uploadCertificateAction } from '../actions/upload-certificate';
import { parseSubjects } from '../lib/subjects';
import { UPLOAD_CONCURRENCY, addFiles, isUploadable, rowPassword, rowProblem, runPool, skippedNotice, summarize } from '../lib/upload-rows';
import type { SharedPassword, UploadRow, UploadRowPatch, UseUploadCertificateResult } from '../types';

const DEFAULT_SHARED: SharedPassword = { enabled: true, value: '' };

// Bulk upload of .pfx files: one row per file, sequential-ish uploads (≤ UPLOAD_CONCURRENCY), retry of failed rows
export const useUploadCertificate = (): UseUploadCertificateResult => {
  const [rows, setRows] = useState<UploadRow[]>([]);
  const [shared, setSharedState] = useState<SharedPassword>(DEFAULT_SHARED);
  const [subjects, setSubjects] = useState('');
  const [tenantId, setTenantId] = useState('');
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

  const setShared = useCallback((patch: Partial<SharedPassword>): void => setSharedState((s) => ({ ...s, ...patch })), []);
  // Editing a failed row makes it pending again
  const updateRow = useCallback((id: string, patch: UploadRowPatch): void => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch, ...(r.status === 'error' ? { status: 'pending', error: null } : {}) } : r))), []);
  const removeRow = useCallback((id: string): void => setRows((rs) => rs.filter((r) => r.id !== id)), []);

  const send = useCallback(
    async (targets: UploadRow[]): Promise<number> => {
      if (!targets.length) return 0;
      const gen = generation.current;
      const allowed = parseSubjects(subjects);
      let uploaded = 0;
      setBusy(true);
      await runPool(targets, UPLOAD_CONCURRENCY, async (row): Promise<void> => {
        if (gen !== generation.current) return;
        const problem = rowProblem(row);
        if (problem) return patchRow(row.id, { status: 'error', error: problem });
        patchRow(row.id, { status: 'uploading', error: null });
        const result = await uploadCertificateAction({ name: row.name.trim(), pfx: bytesToBase64(row.file.bytes), password: rowPassword(row, shared), allowed_subjects: allowed, ...(tenantId ? { tenant_id: tenantId } : {}) });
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
    [patchRow, shared, subjects, tenantId],
  );

  const uploadAll = useCallback((): Promise<number> => send(rows.filter(isUploadable)), [rows, send]);
  const retryRow = useCallback((id: string): Promise<number> => send(rows.filter((r) => r.id === id && isUploadable(r))), [rows, send]);

  const reset = useCallback((): void => {
    generation.current++;
    setRows([]);
    setSharedState(DEFAULT_SHARED);
    setSubjects('');
    setTenantId('');
    setNotice(null);
    setBusy(false);
  }, []);

  const summary = useMemo(() => summarize(rows), [rows]);
  return { rows, summary, busy, notice, shared, setShared, subjects, setSubjects, tenantId, setTenantId, pick, add, setNotice, updateRow, removeRow, uploadAll, retryRow, reset };
};
