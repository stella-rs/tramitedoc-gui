'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAgentWebSocket } from '@/features/agent/hooks/use-agent-websocket';
import { base64ToBytes } from '@/lib/bytes';
import { IS_TAURI } from '@/lib/env';
import { saveFile } from '@/lib/save-file';
import type { PickedFile } from '@/lib/types';
import { BUTTON_LABEL, STAMP_SIZE } from '../lib/signer-options';
import type { AdminSession, SaveMessage, SignerMode, SignerViewModel } from '../types';
import { useAgentPdf } from './use-agent-pdf';
import { useProfileGuides } from './use-profile-guides';
import { useSignLogo } from './use-sign-logo';
import { useSignerState } from './use-signer-state';

// One signing with the local agent: the picked PDF, logo and profile, the signer choices, the signed result and saving it
export const useSignerView = (mode: SignerMode, session: AdminSession): SignerViewModel => {
  const agent = useAgentWebSocket();
  const { agentInfo, certificates, signingStatus, signResponse, listCertificates, resetSigningStatus } = agent;
  const isConnected = agentInfo.status === 'connected';
  const isUnix = agentInfo.platform === 'darwin' || agentInfo.platform === 'linux';

  const pdf = useAgentPdf();
  const localPath = pdf.file?.path ?? '';
  const filename = pdf.file?.name ?? '';
  // Save outcome of the signed PDF it belongs to (a new signature hides it)
  const [saved, setSaved] = useState<{ data: string; message: SaveMessage } | null>(null);

  const logo = useSignLogo(true);
  const guides = useProfileGuides(session.available);
  const [profileId, setProfileId] = useState('');
  const profile = profileId ? guides.find(profileId) : null;

  const state = useSignerState({ mode, isUnix, certificates, signDocument: agent.signDocument, localPath, filename, defaultTab: 'quick', defaultPageMode: 'all', logo: logo.logo, profile });

  useEffect(() => {
    if (isConnected) listCertificates();
  }, [isConnected, listCertificates]);

  const signedData = signResponse?.data ?? null;
  const signedBytes = useMemo(() => (signedData ? base64ToBytes(signedData) : null), [signedData]);
  const saveMessage = saved && saved.data === signedData ? saved.message : null;

  const handleSave = async (): Promise<void> => {
    if (!signedBytes || !signedData) return;
    try {
      const path = await saveFile(signedBytes, signResponse?.filename ?? `firmado-${filename}`);
      if (path && IS_TAURI) setSaved({ data: signedData, message: { ok: true, text: `Guardado en ${path}` } });
    } catch (err) {
      setSaved({ data: signedData, message: { ok: false, text: `No se pudo guardar: ${err instanceof Error ? err.message : String(err)}` } });
    }
  };

  const handlePickFile = async (given?: PickedFile): Promise<void> => {
    const picked = await pdf.pick(given);
    if (!picked) return;
    state.resetState();
    resetSigningStatus();
  };

  // The agent already left the signed file on disk next to the original (local_path)
  const handleAccept = (): void => {
    state.resetState();
    resetSigningStatus();
    pdf.clear();
  };

  const handlePositionSelected = (x: number, y: number): void => {
    state.setStampPos({ x, y });
    state.setIsPickingPos(false);
  };

  return {
    isConnected,
    logo,
    session,
    guides,
    profileId,
    setProfileId,
    signingStatus,
    signErrorMessage: signResponse?.message,
    pdf,
    state,
    localPath,
    filename,
    viewerBytes: signedBytes ?? pdf.file?.bytes ?? null,
    signedBytes,
    saveMessage,
    stampSize: STAMP_SIZE[mode],
    isFormValid: isConnected && !!state.effectiveSelectedCertId && !!localPath && signingStatus !== 'signing',
    certList: {
      certificates,
      selectedCertId: state.effectiveSelectedCertId,
      onSelectCert: state.setSelectedCertId,
      isListing: agent.isListingCertificates,
      error: agent.certError,
      onRefresh: listCertificates,
    },
    signLabel: BUTTON_LABEL[mode][state.activeTab],
    handlePickFile,
    handleSave,
    handleAccept,
    handlePositionSelected,
    resetSigningStatus,
  };
};
