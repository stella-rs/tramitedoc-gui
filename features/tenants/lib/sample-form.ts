import type { PickedFile } from '@/lib/types';
import { bytesToBase64 } from '@/lib/bytes';
import type { CreateSampleInput, SampleFormValues, TenantSample, UpdateSampleInput } from '../types';
import { guideValue, parseGuide } from './sample-guide';

// Same limit as the API (POST /api/admin/tenants/{ref}/samples)
export const MAX_SAMPLE_BYTES = 10 * 1024 * 1024;

export const EMPTY_SAMPLE_FORM: SampleFormValues = { name: '', description: '', guide: '' };

// Form values of an existing sample
export const sampleToForm = (s: TenantSample): SampleFormValues => ({ name: s.name, description: s.description ?? '', guide: guideValue(s) });

// "Oficio 2026.pdf" → "Oficio 2026"
export const nameFromPdf = (filename: string): string => {
  const base = filename.split(/[\\/]/).pop() ?? filename;
  return base.replace(/\.pdf$/i, '').trim() || base;
};

const isPdf = (bytes: Uint8Array): boolean => bytes.length >= 5 && String.fromCharCode(...bytes.subarray(0, 5)) === '%PDF-';

// Why a picked file can't be a sample (Spanish), or null
export const validateSamplePdf = (file: Pick<PickedFile, 'name' | 'bytes'>): string | null => {
  if (!/\.pdf$/i.test(file.name) || !isPdf(file.bytes)) return 'El PDF de prueba debe ser un PDF.';
  if (file.bytes.length > MAX_SAMPLE_BYTES) return `El PDF pesa ${(file.bytes.length / 1024 / 1024).toFixed(1)} MB; el máximo es 10 MB.`;
  return null;
};

// First problem of the form, or null; a new sample also needs its PDF
export const sampleFormProblem = (values: SampleFormValues, file: PickedFile | null, creating: boolean): string | null => {
  if (creating && !file) return 'Elige el PDF de prueba.';
  if (creating && file) {
    const problem = validateSamplePdf(file);
    if (problem) return problem;
  }
  return values.name.trim() ? null : 'El nombre es obligatorio.';
};

// POST body: the PDF in base64 and at most one guide (profile or stamp style)
export const toCreateSampleInput = (values: SampleFormValues, file: PickedFile, docTypeCode?: string): CreateSampleInput => {
  const guide = parseGuide(values.guide);
  const description = values.description.trim();
  return {
    name: values.name.trim(),
    ...(description ? { description } : {}),
    pdf_base64: bytesToBase64(file.bytes),
    filename: file.name,
    ...(guide.profile_id ? { profile_id: guide.profile_id } : {}),
    ...(guide.stamp_style ? { stamp_style: guide.stamp_style } : {}),
    ...(docTypeCode ? { doc_type_code: docTypeCode } : {}),
  };
};

// PATCH body with only what changed; switching the guide clears the other kind (null)
export const toUpdateSampleInput = (sample: TenantSample, values: SampleFormValues): UpdateSampleInput => {
  const out: UpdateSampleInput = {};
  const name = values.name.trim();
  const description = values.description.trim();
  if (name !== sample.name) out.name = name;
  if (description !== (sample.description ?? '')) out.description = description;
  const guide = parseGuide(values.guide);
  if (guide.profile_id !== sample.profile_id) out.profile_id = guide.profile_id;
  if (guide.stamp_style !== sample.stamp_style) out.stamp_style = guide.stamp_style;
  return out;
};

// 409 from the API: the name is already used in this entity
// (a 409 about the document type keeps the API's "Ese tipo ya tiene un PDF de prueba")
export const sampleSaveError = (status: number, message: string): string => (status === 409 && !/tipo/i.test(message) ? 'Ya existe un PDF de prueba con ese nombre en esta entidad.' : message);
