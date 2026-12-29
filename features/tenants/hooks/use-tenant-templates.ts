'use client';

import { useState } from 'react';
import type { StampStyle } from '@/features/profiles/types';
import type { ActionQueryState } from '@/hooks/types';
import { useGetLogos } from '@/features/systems/hooks/use-get-logos';
import { useGetTestTemplates } from '@/features/systems/hooks/use-get-test-templates';
import { useTestSign } from '@/features/systems/hooks/use-test-sign';
import { resultRow, signedFilename, withRun } from '@/features/systems/lib/test-runs';
import { defaultCertificateChoice, guideStyle, testSignBody } from '@/features/systems/lib/test-sign-body';
import type { ApiKey, PreviewDoc, ResultRow, RunState, TestCase } from '@/features/systems/types';
import { pickFile, pickPdf } from '@/lib/pick-pdf';
import { saveFile } from '@/lib/save-file';
import type { PickedFile } from '@/lib/types';
import { templateSyncState } from '../lib/document-templates';
import { currentSgdKey } from '../lib/sgd-keys';
import type { DocumentType, DocumentTypeList, Tenant, TemplateRow, TenantSample, TenantSampleList, UseTenantTemplatesResult } from '../types';
import { useDeleteSample } from './use-delete-sample';
import { useDeleteTemplate } from './use-delete-template';
import { useDownloadTemplate } from './use-download-template';
import { useDeleteTypePdf } from './use-delete-type-pdf';
import { useLoadTypePdf } from './use-load-type-pdf';
import { usePutTypeGuide } from './use-put-type-guide';
import { useUploadTemplate } from './use-upload-template';
import { useUploadTypePdf } from './use-upload-type-pdf';

const NO_TYPES: DocumentType[] = [];
// Key of a type's PDF in the busy/error maps, apart from its .docx
const pdfKey = (code: string): string => `pdf:${code}`;
const NO_SAMPLES: TenantSample[] = [];

// Plantillas tab: per SGD document type its .docx, its status in the SGD, its PDF, its stamp and a test run
export const useTenantTemplates = (tenant: Tenant, typesQuery: ActionQueryState<DocumentTypeList | null>, samplesQuery: ActionQueryState<TenantSampleList | null>, systems: ApiKey[]): UseTenantTemplatesResult => {
  const upload = useUploadTemplate();
  const download = useDownloadTemplate();
  const removeDocx = useDeleteTemplate();
  const { remove: removeSample } = useDeleteSample();
  const { save: saveGuide } = usePutTypeGuide();
  const uploadTypePdf = useUploadTypePdf();
  const removeTypePdf = useDeleteTypePdf();
  const { load: loadTypePdf } = useLoadTypePdf();
  const { testSign, keyDialog } = useTestSign();
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [deletingDocx, setDeletingDocx] = useState<string | null>(null);
  const [deletingSample, setDeletingSample] = useState<TenantSample | null>(null);
  const [deletingPdf, setDeletingPdf] = useState<DocumentType | null>(null);
  const [docxPreview, setDocxPreview] = useState<UseTenantTemplatesResult['docxPreview']>(null);
  const [preview, setPreview] = useState<PreviewDoc | null>(null);
  const [runs, setRuns] = useState<Record<string, RunState>>({});
  // Type whose run is open in the result dialog
  const [resultCode, setResultCode] = useState<string | null>(null);

  const types = typesQuery.data?.types ?? NO_TYPES;
  const samples = samplesQuery.data?.samples ?? NO_SAMPLES;
  const { reload: reloadTypes } = typesQuery;
  const { reload: reloadSamples } = samplesQuery;
  // "Probar" signs as the SGD credential in use, with the entity's newest test certificate (else the built-in one)
  const sgd = currentSgdKey(systems);
  const certs = useGetTestTemplates(tenant.id);
  const certificate = defaultCertificateChoice(certs.data?.tenant_certificates ?? []);
  const logosQuery = useGetLogos(sgd?.id ?? null);
  const logos = logosQuery.data ? { own: logosQuery.data.logos, inherited: logosQuery.data.tenant_logos ?? [] } : null;

  const mark = (code: string, on: boolean, error: string | null = null): void => {
    setBusy((b) => ({ ...b, [code]: on }));
    setErrors((e) => ({ ...e, [code]: error }));
  };

  const uploadDocx = async (code: string, given?: PickedFile): Promise<void> => {
    let file = given;
    try {
      file = given ?? (await pickFile(['docx'], 'Documento Word (.docx)')) ?? undefined;
    } catch (err) {
      return mark(code, false, err instanceof Error ? err.message : 'No se pudo leer el archivo.');
    }
    if (!file) return;
    mark(code, true);
    const failure = await upload.run(tenant.id, code, file);
    mark(code, false, failure);
    if (!failure) reloadTypes();
  };

  const downloadDocx = async (code: string): Promise<void> => {
    mark(code, true);
    mark(code, false, await download.run(tenant.id, code));
  };

  const uploadPdf = async (code: string, given?: PickedFile): Promise<void> => {
    const key = pdfKey(code);
    let file = given;
    try {
      file = given ?? (await pickPdf()) ?? undefined;
    } catch (err) {
      return mark(key, false, err instanceof Error ? err.message : 'No se pudo leer el archivo.');
    }
    if (!file) return;
    mark(key, true);
    const failure = await uploadTypePdf.run(tenant.id, code, file);
    mark(key, false, failure);
    if (!failure) reloadTypes();
  };

  const viewPdf = async (type: DocumentType): Promise<void> => {
    const key = pdfKey(type.code);
    mark(key, true);
    const doc = await loadTypePdf(tenant.id, type.code, `${type.name} · PDF`);
    const failed = typeof doc === 'string';
    mark(key, false, failed ? doc : null);
    if (!failed) setPreview(doc);
  };

  const setGuide = async (code: string, guide: StampStyle): Promise<void> => {
    mark(code, true);
    const failure = await saveGuide(tenant.id, code, guide);
    mark(code, false, failure);
    if (!failure) reloadTypes();
  };

  const caseOf = (type: DocumentType): TestCase => ({ template: type.code, source: 'doc_type', stampStyle: guideStyle(type.guide ?? {}) });

  const test = async (code: string): Promise<void> => {
    const type = types.find((t) => t.code === code);
    if (!sgd || !(type?.template || type?.pdf)) return;
    setResultCode(code);
    setRuns((r) => ({ ...r, [code]: { status: 'running' } }));
    const state = await testSign(sgd.id, testSignBody(caseOf(type), certificate));
    setRuns((r) => withRun(r, code, state));
    if (!state) setResultCode(null);
  };

  const rows: TemplateRow[] = types.map((type) => {
    const run = runs[type.code];
    const testCase = caseOf(type);
    return {
      type,
      sync: templateSyncState(type),
      guide: testCase.stampStyle,
      busy: !!busy[type.code],
      error: errors[type.code] ?? null,
      pdfBusy: !!busy[pdfKey(type.code)],
      pdfError: errors[pdfKey(type.code)] ?? null,
      result: run ? resultRow(testCase, run, { templateName: type.name, logos }) : null,
    };
  });

  const outdated = typesQuery.error?.status === 404;

  return {
    keyDialog,
    loading: typesQuery.loading,
    loaded: !!typesQuery.data,
    outdated,
    error: outdated ? null : typesQuery.error,
    emptyCatalog: !!typesQuery.data && types.length === 0 && !typesQuery.data.catalog_updated_at,
    catalogUpdatedAt: typesQuery.data?.catalog_updated_at ?? null,
    rows,
    orphans: typesQuery.data?.orphans ?? [],
    oldSamples: samples.filter((s) => !s.doc_type_code),
    uploadDocx: (code: string, given?: PickedFile): void => void uploadDocx(code, given),
    rejectDocx: (code: string, message: string): void => mark(code, false, message),
    downloadDocx: (code: string): void => void downloadDocx(code),
    docxPreview,
    previewDocx: setDocxPreview,
    closeDocxPreview: (): void => setDocxPreview(null),
    askDeleteDocx: setDeletingDocx,
    deletingDocx,
    cancelDeleteDocx: (): void => setDeletingDocx(null),
    confirmDeleteDocx: async (): Promise<string | null> => {
      const failure = deletingDocx ? await removeDocx.run(tenant.id, deletingDocx) : null;
      if (!failure) reloadTypes();
      return failure;
    },
    askDeleteSample: setDeletingSample,
    deletingSample,
    cancelDeleteSample: (): void => setDeletingSample(null),
    confirmDeleteSample: async (): Promise<string | null> => {
      const failure = deletingSample ? await removeSample(tenant.id, deletingSample.id) : null;
      if (!failure) reloadSamples();
      return failure;
    },
    setGuide: (code: string, guide: StampStyle): void => void setGuide(code, guide),
    uploadPdf: (code: string, given?: PickedFile): void => void uploadPdf(code, given),
    rejectPdf: (code: string, message: string): void => mark(pdfKey(code), false, message),
    viewPdf: (code: string): void => {
      const type = types.find((t) => t.code === code);
      if (type) void viewPdf(type);
    },
    askDeletePdf: (code: string): void => setDeletingPdf(types.find((t) => t.code === code) ?? null),
    deletingPdf,
    cancelDeletePdf: (): void => setDeletingPdf(null),
    confirmDeletePdf: async (): Promise<string | null> => {
      const failure = deletingPdf ? await removeTypePdf.run(tenant.id, deletingPdf.code) : null;
      if (!failure) reloadTypes();
      return failure;
    },
    preview,
    closePreview: (): void => setPreview(null),
    canTest: !!sgd,
    testHint: sgd ? null : 'Crea la credencial del SGD (pestaña SGD) para probar la firma.',
    test: (code: string): void => void test(code),
    shownResult: rows.find((r) => r.type.code === resultCode)?.result ?? null,
    showResult: setResultCode,
    closeResult: (): void => setResultCode(null),
    downloadResult: (row: ResultRow): void => {
      if (row.state.status === 'done' && row.state.pdf) void saveFile(row.state.pdf, signedFilename(row));
    },
  };
};
