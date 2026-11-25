'use client';

import { useCallback, useMemo, useState } from 'react';
import type { ActionQueryState } from '@/hooks/types';
import { useGetLogos } from '@/features/systems/hooks/use-get-logos';
import { useGetTestTemplatePdfs } from '@/features/systems/hooks/use-get-test-template-pdfs';
import { useGetTestTemplates } from '@/features/systems/hooks/use-get-test-templates';
import { useTestSign } from '@/features/systems/hooks/use-test-sign';
import { resultPreview, resultRow, signedFilename } from '@/features/systems/lib/test-runs';
import { defaultCertificateChoice, sampleSubject, testSignBody } from '@/features/systems/lib/test-sign-body';
import type { ApiKey, PreviewDoc, ResultRow, RunState, SystemProfile, TestCase } from '@/features/systems/types';
import { pickFile } from '@/lib/pick-pdf';
import { saveFile } from '@/lib/save-file';
import type { PickedFile } from '@/lib/types';
import { freeSamples, sampleForType, templateSyncState, typeGuide, typesWithoutSample } from '../lib/document-templates';
import { guideGroups } from '../lib/sample-guide';
import { sampleToForm, toUpdateSampleInput } from '../lib/sample-form';
import { currentSgdKey } from '../lib/sgd-keys';
import type { DocumentType, DocumentTypeList, GuideValue, Tenant, TemplateRow, TenantSample, TenantSampleList, UseTenantTemplatesResult } from '../types';
import { useDeleteSample } from './use-delete-sample';
import { useDeleteTemplate } from './use-delete-template';
import { useDownloadTemplate } from './use-download-template';
import { useUpdateSample } from './use-update-sample';
import { useUploadTemplate } from './use-upload-template';

const NO_TYPES: DocumentType[] = [];
const NO_SAMPLES: TenantSample[] = [];

// Plantillas tab: per SGD document type its .docx, its status in the SGD, its test PDF, its guide and a test run
export const useTenantTemplates = (tenant: Tenant, typesQuery: ActionQueryState<DocumentTypeList | null>, samplesQuery: ActionQueryState<TenantSampleList | null>, profiles: SystemProfile[], systems: ApiKey[]): UseTenantTemplatesResult => {
  const upload = useUploadTemplate();
  const download = useDownloadTemplate();
  const removeDocx = useDeleteTemplate();
  const { remove: removeSample } = useDeleteSample();
  const { update } = useUpdateSample();
  const { testSign } = useTestSign();
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [deletingDocx, setDeletingDocx] = useState<string | null>(null);
  const [deletingSample, setDeletingSample] = useState<TenantSample | null>(null);
  const [dialog, setDialog] = useState<UseTenantTemplatesResult['dialog']>(null);
  const [preview, setPreview] = useState<PreviewDoc | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [runs, setRuns] = useState<Record<string, RunState>>({});

  const types = typesQuery.data?.types ?? NO_TYPES;
  const samples = samplesQuery.data?.samples ?? NO_SAMPLES;
  const { reload: reloadTypes } = typesQuery;
  const { reload: reloadSamples } = samplesQuery;
  const reload = useCallback((): void => {
    reloadTypes();
    reloadSamples();
  }, [reloadTypes, reloadSamples]);

  // Test PDFs of the types, for thumbnails and preview
  const linked = useMemo(() => types.map((t) => sampleForType(t, samples)).filter((s): s is TenantSample => !!s), [types, samples]);
  const pdfs = useGetTestTemplatePdfs(
    useMemo(() => linked.map((s) => ({ id: s.id, source: 'tenant' as const })), [linked]),
    tenant.id,
  );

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

  const setGuide = async (code: string, guide: GuideValue): Promise<void> => {
    const sample = linked.find((s) => s.doc_type_code === code) ?? types.find((t) => t.code === code)?.sample;
    if (!sample) return;
    mark(code, true);
    const ok = await update(tenant.id, sample.id, toUpdateSampleInput(sample, { ...sampleToForm(sample), guide }));
    mark(code, false, ok ? null : 'No se pudo guardar la guía.');
    if (ok) reload();
  };

  const test = async (code: string): Promise<void> => {
    const type = types.find((t) => t.code === code);
    const sample = type ? sampleForType(type, samples) : null;
    if (!sgd || !sample) return;
    const testCase: TestCase = { template: sample.id, source: 'tenant', ...sampleSubject(sample) };
    setRuns((r) => ({ ...r, [code]: { status: 'running' } }));
    const state = await testSign(sgd.id, testSignBody(testCase, certificate));
    setRuns((r) => ({ ...r, [code]: state }));
  };

  const rows: TemplateRow[] = types.map((type) => {
    const sample = sampleForType(type, samples);
    const run = runs[type.code];
    return {
      type,
      sync: templateSyncState(type),
      sample,
      pdf: sample ? pdfs[sample.id] : undefined,
      guide: typeGuide(sample),
      busy: !!busy[type.code],
      error: errors[type.code] ?? null,
      result: run && sample ? resultRow({ template: sample.id, source: 'tenant', ...sampleSubject(sample) }, run, { templateName: type.name, profile: profiles.find((p) => p.id === sample.profile_id), logos }) : null,
    };
  });

  const outdated = typesQuery.error?.status === 404;

  return {
    loading: typesQuery.loading,
    loaded: !!typesQuery.data,
    outdated,
    error: outdated ? null : typesQuery.error,
    emptyCatalog: !!typesQuery.data && types.length === 0 && !typesQuery.data.catalog_updated_at,
    catalogUpdatedAt: typesQuery.data?.catalog_updated_at ?? null,
    rows,
    orphans: typesQuery.data?.orphans ?? [],
    freeSamples: freeSamples(samples),
    linkableTypes: typesWithoutSample(types, samples),
    guideGroups: useMemo(() => guideGroups(profiles, systems), [profiles, systems]),
    uploadDocx: (code: string, given?: PickedFile): void => void uploadDocx(code, given),
    rejectDocx: (code: string, message: string): void => mark(code, false, message),
    downloadDocx: (code: string): void => void downloadDocx(code),
    askDeleteDocx: setDeletingDocx,
    deletingDocx,
    cancelDeleteDocx: (): void => setDeletingDocx(null),
    confirmDeleteDocx: async (): Promise<string | null> => {
      const failure = deletingDocx ? await removeDocx.run(tenant.id, deletingDocx) : null;
      if (!failure) reloadTypes();
      return failure;
    },
    dialog,
    openPdfDialog: (type: DocumentType, sample: TenantSample | null): void => setDialog({ sample, docType: sample ? null : { code: type.code, name: type.name } }),
    closePdfDialog: (): void => setDialog(null),
    askDeleteSample: setDeletingSample,
    deletingSample,
    cancelDeleteSample: (): void => setDeletingSample(null),
    confirmDeleteSample: async (): Promise<string | null> => {
      const failure = deletingSample ? await removeSample(tenant.id, deletingSample.id) : null;
      if (!failure) reload();
      return failure;
    },
    setGuide: (code: string, guide: GuideValue): void => void setGuide(code, guide),
    linkSample: (sampleId: string, code: string): void => {
      setLinkError(null);
      void update(tenant.id, sampleId, { doc_type_code: code }).then((ok): void => {
        if (ok) reload();
        else setLinkError('No se pudo vincular el PDF a ese tipo (puede que ya tenga uno).');
      });
    },
    linkError,
    preview,
    previewSample: (row: TemplateRow): void => {
      if (row.sample && row.pdf?.status === 'ready') setPreview({ title: `${row.type.name} · PDF de prueba`, description: row.sample.name, filename: row.sample.filename || `${row.type.code}.pdf`, bytes: row.pdf.bytes });
    },
    closePreview: (): void => setPreview(null),
    canTest: !!sgd,
    testHint: sgd ? null : 'Crea la credencial del SGD (pestaña SGD) para probar la firma.',
    test: (code: string): void => void test(code),
    previewResult: (row: ResultRow): void => {
      const doc = resultPreview(row);
      if (doc) setPreview(doc);
    },
    downloadResult: (row: ResultRow): void => {
      if (row.state.status === 'done' && row.state.pdf) void saveFile(row.state.pdf, signedFilename(row));
    },
    reload,
  };
};
