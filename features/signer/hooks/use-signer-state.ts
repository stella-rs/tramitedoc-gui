'use client';

import { useMemo, useState } from 'react';
import { IS_TAURI } from '@/lib/env';
import { buildSignRequest, certificateRequiresPin, effectiveCertificateId, togglePageIn } from '../lib/sign-request';
import { DEFAULT_MOTIVO } from '../lib/signer-options';
import type { PageMode, SignerState, SignerTab, StampPos, UseSignerStateOptions } from '../types';
import { useClientVersion } from './use-client-version';

const CLIENT_NAME = IS_TAURI ? 'Firma Desktop' : 'Tramitedoc Consola Web';
const NO_STAMP: StampPos = { x: 0, y: 0 };

// Certificate, tab, motivo, pages and stamp choices of one signing, plus the PIN step before sign_document
export const useSignerState = ({ mode, isUnix, certificates, signDocument, localPath, filename, ciudad = 'Ayacucho', cargo = '', defaultTab = 'quick', defaultPageMode = 'all', logoUrl = '', logo = null, profile = null }: UseSignerStateOptions): SignerState => {
  const [selectedCertId, setSelectedCertId] = useState('');
  const [activeTab, setActiveTab] = useState<SignerTab>(defaultTab);
  const clientVersion = useClientVersion();

  // Advanced: editable only in advanced signing
  const [lugar, setLugar] = useState(`${ciudad}, Peru`);
  const [motivo, setMotivo] = useState(DEFAULT_MOTIVO);

  // Advanced: pages and stamp
  const [pageMode, setPageMode] = useState<PageMode>(defaultPageMode);
  const [stampPos, setStampPos] = useState<StampPos>(NO_STAMP);
  const [isPickingPos, setIsPickingPos] = useState(false);
  const [pdfPageCount, setPdfPageCount] = useState(0);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [showPinModal, setShowPinModal] = useState(false);

  const effectiveSelectedCertId = useMemo(() => effectiveCertificateId(certificates, selectedCertId), [certificates, selectedCertId]);
  const requiresPin = useMemo(() => certificateRequiresPin(certificates, effectiveSelectedCertId, isUnix), [certificates, effectiveSelectedCertId, isUnix]);

  const executeSign = (pin?: string): void => {
    if (!effectiveSelectedCertId) return;
    signDocument(buildSignRequest({ mode, tab: activeTab, motivo, lugar, pageMode, selectedPages, stampPos, profile }, { localPath, filename, certificateId: effectiveSelectedCertId, pin, requiresPin, ciudad, cargo, logoUrl, logo, clientName: CLIENT_NAME, clientVersion }));
  };

  const handleSign = (): void => {
    if (!effectiveSelectedCertId) return;
    if (requiresPin) setShowPinModal(true);
    else executeSign();
  };

  const handlePinConfirm = (pin: string): void => {
    setShowPinModal(false);
    executeSign(pin);
  };

  const togglePage = (page: number): void => setSelectedPages((prev) => togglePageIn(prev, page));

  const resetState = (): void => {
    setSelectedCertId('');
    setActiveTab(defaultTab);
    setLugar(`${ciudad}, Peru`);
    setMotivo(DEFAULT_MOTIVO);
    setPageMode(defaultPageMode);
    setStampPos(NO_STAMP);
    setIsPickingPos(false);
    setSelectedPages([]);
    setShowPinModal(false);
  };

  return {
    activeTab,
    setActiveTab,
    selectedCertId,
    setSelectedCertId,
    effectiveSelectedCertId,
    lugar,
    setLugar,
    motivo,
    setMotivo,
    pageMode,
    setPageMode,
    stampPos,
    setStampPos,
    isPickingPos,
    setIsPickingPos,
    pdfPageCount,
    setPdfPageCount,
    selectedPages,
    togglePage,
    showPinModal,
    setShowPinModal,
    handleSign,
    handlePinConfirm,
    resetState,
  };
};
