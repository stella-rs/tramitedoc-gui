import type { PickedFile } from '@/lib/types';
import type { DocumentType, TemplateSyncState, TenantSample } from '../types';
import { guideValue } from './sample-guide';

// Same limit as the API (PUT /api/admin/tenants/{ref}/templates/{code})
export const MAX_DOCX_BYTES = 10 * 1024 * 1024;

const ZIP_SIGNATURE = [0x50, 0x4b, 0x03, 0x04];

// Why a picked file can't be a template (Spanish), or null: .docx (a ZIP) of at most 10 MB
export const validateDocx = (file: Pick<PickedFile, 'name' | 'bytes'>): string | null => {
  if (!/\.docx$/i.test(file.name)) return 'La plantilla debe ser un documento .docx.';
  if (file.bytes.length < 4 || !ZIP_SIGNATURE.every((b, i) => file.bytes[i] === b)) return 'El archivo no es un .docx válido.';
  if (file.bytes.length > MAX_DOCX_BYTES) return `La plantilla pesa ${(file.bytes.length / 1024 / 1024).toFixed(1)} MB; el máximo es 10 MB.`;
  return null;
};

export const TEMPLATE_SYNC_LABELS: Record<TemplateSyncState, string> = {
  synced: 'Sincronizada',
  pending: 'Pendiente de sincronizar',
  sgd_only: 'Solo en el SGD (se importará)',
  none: 'Sin plantilla',
};

// Where the type's template stands between tramitedoc and the SGD
export const templateSyncState = (t: Pick<DocumentType, 'template' | 'in_sync' | 'sgd_template_sha256'>): TemplateSyncState => {
  if (t.template) return t.in_sync ? 'synced' : 'pending';
  return t.sgd_template_sha256 ? 'sgd_only' : 'none';
};

// The test PDF of each type: the samples list (fresh after edits) wins over the catalog's copy
export const sampleForType = (t: Pick<DocumentType, 'code' | 'sample'>, samples: TenantSample[]): TenantSample | null => samples.find((s) => s.doc_type_code === t.code) ?? t.sample ?? null;

// The guide select value of a type (from its test PDF); '' without one
export const typeGuide = (sample: TenantSample | null): string => (sample ? guideValue(sample) : '');

// Samples from before the catalog (no document type)
export const freeSamples = (samples: TenantSample[]): TenantSample[] => samples.filter((s) => !s.doc_type_code);

// Types that still have no test PDF (a free sample can be linked to them)
export const typesWithoutSample = (types: DocumentType[], samples: TenantSample[]): DocumentType[] => types.filter((t) => !sampleForType(t, samples));

// Name of each linked sample's document type, for the Pruebas tab
export const sampleTypeNames = (types: Pick<DocumentType, 'code' | 'name'>[], samples: Pick<TenantSample, 'id' | 'doc_type_code'>[]): Map<string, string> => {
  const names = new Map(types.map((t) => [t.code, t.name]));
  return new Map(samples.filter((s) => s.doc_type_code && names.has(s.doc_type_code)).map((s) => [s.id, names.get(s.doc_type_code as string) as string]));
};
