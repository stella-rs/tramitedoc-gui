'use client';

import { useMemo, useState } from 'react';
import { useGetTestTemplates } from '@/features/systems/hooks/use-get-test-templates';
import { certificateOptions, validCertificateChoice } from '@/features/systems/lib/test-sign-body';
import type { CertificateChoice } from '@/features/systems/types';
import { pickPdf } from '@/lib/pick-pdf';
import { saveFile } from '@/lib/save-file';
import type { PickedFile } from '@/lib/types';
import { togglePageIn } from '../lib/sign-request';
import { DEFAULT_MOTIVO, STAMP_SIZE } from '../lib/signer-options';
import { buildTestSignPdfBody, testDefaultLogoLabel, testSignSummary } from '../lib/test-sign-pdf';
import type { PageMode, SignerMode, StampPos, TestSignerViewModel } from '../types';
import { useProfileGuides } from './use-profile-guides';
import { useSignLogo } from './use-sign-logo';
import { useTestSignPdf } from './use-test-sign-pdf';

const NO_STAMP: StampPos = { x: 0, y: 0 };

// Server test signature of any PDF (needs the admin session): entity, its test certificate, logo, profile or manual position
export const useTestSignerView = (mode: SignerMode): TestSignerViewModel => {
  const [file, setFile] = useState<PickedFile | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [tenantId, setTenantIdState] = useState('');
  const [choice, setChoice] = useState<CertificateChoice | null>(null);
  const [profileId, setProfileId] = useState('');
  const [motivo, setMotivo] = useState(DEFAULT_MOTIVO);
  const [pageMode, setPageMode] = useState<PageMode>('first');
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [stampPos, setStampPos] = useState<StampPos>(NO_STAMP);
  const [isPickingPos, setIsPickingPos] = useState(false);
  const [pdfPageCount, setPdfPageCount] = useState(0);
  const logo = useSignLogo(false);
  const guides = useProfileGuides(true);
  const run = useTestSignPdf();

  // The entity's test certificates (GET test-templates?tenant=); none = the built-in one
  const templates = useGetTestTemplates(tenantId || null);
  const tenantCerts = useMemo(() => (tenantId ? (templates.data?.tenant_certificates ?? []) : []), [templates.data, tenantId]);
  const certificateChoice = validCertificateChoice(choice, tenantCerts);

  const pickFile = async (given?: PickedFile): Promise<void> => {
    setFileError(null);
    try {
      const picked = given ?? (await pickPdf());
      if (!picked) return;
      setFile(picked);
      setStampPos(NO_STAMP);
      setSelectedPages([]);
      run.reset();
    } catch (err) {
      setFileError(err instanceof Error ? err.message : 'No se pudo abrir el archivo.');
    }
  };

  const sign = (): void => {
    if (!file) return;
    void run.sign(buildTestSignPdfBody({ file, mode, tenantId, certificateChoice, logo: logo.logo, profileId, stampPos, pageMode, selectedPages, motivo }));
  };

  return {
    file,
    fileError,
    pickFile,
    rejectFile: setFileError,
    tenantId,
    setTenantId: (id: string): void => {
      setTenantIdState(id);
      setChoice(null);
    },
    certificateOptions: certificateOptions(tenantCerts),
    certificateChoice,
    setCertificateChoice: setChoice,
    logo,
    defaultLogoLabel: testDefaultLogoLabel(tenantId),
    guides,
    profileId,
    setProfileId,
    motivo,
    setMotivo,
    pageMode,
    setPageMode,
    selectedPages,
    togglePage: (page: number): void => setSelectedPages((prev) => togglePageIn(prev, page)),
    stampPos,
    setStampPos,
    isPickingPos,
    togglePickingPos: (): void => setIsPickingPos((p) => !p),
    pdfPageCount,
    setPdfPageCount,
    handlePositionSelected: (x: number, y: number): void => {
      setStampPos({ x, y });
      setIsPickingPos(false);
    },
    stampSize: STAMP_SIZE[mode],
    viewerBytes: run.signedBytes ?? file?.bytes ?? null,
    busy: run.busy,
    error: run.error,
    result: run.result,
    resultSummary: run.result ? testSignSummary(run.result) : [],
    canSign: !!file && !run.busy && (pageMode !== 'list' || !!profileId || selectedPages.length > 0),
    sign,
    download: (): void => {
      if (run.signedBytes) void saveFile(run.signedBytes, run.result?.filename || `prueba-${file?.name ?? 'firmado.pdf'}`);
    },
    again: run.reset,
  };
};
