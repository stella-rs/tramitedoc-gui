'use client';

import { useCallback, useState, type FormEvent } from 'react';
import { pickFile } from '@/lib/pick-pdf';
import type { PickedFile } from '@/lib/types';
import { EMPTY_SAMPLE_FORM, nameFromPdf, sampleFormProblem, sampleToForm, toCreateSampleInput, toUpdateSampleInput, validateSamplePdf } from '../lib/sample-form';
import type { DocumentType, SampleFormValues, TenantSample, UseSampleFormResult } from '../types';
import { useCreateSample } from './use-create-sample';
import { useUpdateSample } from './use-update-sample';

// An existing sample's values; a new one for a document type starts with the type's name
const fromSample = (sample: TenantSample | null, docType?: Pick<DocumentType, 'code' | 'name'> | null): SampleFormValues => (sample ? sampleToForm(sample) : { ...EMPTY_SAMPLE_FORM, name: docType?.name ?? '' });

// Upload (sample = null) or edit form of an entity sample; `open` changes whenever the dialog opens
export const useSampleForm = (tenantId: string, sample: TenantSample | null, open: boolean, onSaved: () => void, docType?: Pick<DocumentType, 'code' | 'name'> | null): UseSampleFormResult => {
  const create = useCreateSample();
  const update = useUpdateSample();
  const [values, setAll] = useState<SampleFormValues>(() => fromSample(sample, docType));
  const [file, setFileState] = useState<PickedFile | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [formFor, setFormFor] = useState<{ sample: TenantSample | null; open: boolean }>({ sample, open });

  // Another sample (or the dialog reopened): start over, forgetting the picked PDF
  if (formFor.sample !== sample || formFor.open !== open) {
    setFormFor({ sample, open });
    setAll(fromSample(sample, docType));
    setFileState(null);
    setLocalError(null);
    create.clearError();
    update.clearError();
  }

  const setValues = useCallback((changes: Partial<SampleFormValues>): void => setAll((cur) => ({ ...cur, ...changes })), []);

  // A new PDF names the sample after it while the name is still empty or the previous file's
  const setFile = useCallback(
    (picked: PickedFile): void => {
      const problem = validateSamplePdf(picked);
      setLocalError(problem);
      if (problem) return;
      setAll((cur) => (!cur.name.trim() || (file && cur.name === nameFromPdf(file.name)) ? { ...cur, name: nameFromPdf(picked.name) } : cur));
      setFileState(picked);
    },
    [file],
  );

  const pick = useCallback(async (): Promise<void> => {
    try {
      const picked = await pickFile(['pdf'], 'PDF');
      if (picked) setFile(picked);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'No se pudo leer el archivo.');
    }
  }, [setFile]);

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const problem = sampleFormProblem(values, file, !sample);
    setLocalError(problem);
    if (problem) return;
    const saved = sample ? await update.update(tenantId, sample.id, toUpdateSampleInput(sample, values)) : !!file && (await create.create(tenantId, toCreateSampleInput(values, file, docType?.code)));
    if (saved) onSaved();
  };

  return { values, setValues, file, pick, setFile, busy: create.busy || update.busy, error: localError ?? create.error ?? update.error, setError: setLocalError, submit };
};
