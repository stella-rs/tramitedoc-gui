'use client';

import { useEffect } from 'react';
import { useAgentWebSocket } from '@/features/agent/hooks/use-agent-websocket';
import { useAgentPdf } from '@/features/signer/hooks/use-agent-pdf';
import type { PickedFile } from '@/lib/types';
import type { ValidateViewModel } from '../types';

// Picks a PDF and asks the local agent to validate its signatures (again when the file or the connection changes)
export const useValidateView = (): ValidateViewModel => {
  const { agentInfo, validateStatus, validateResponse, validateDocument, resetValidateStatus } = useAgentWebSocket();
  const isConnected = agentInfo.status === 'connected';
  const pdf = useAgentPdf();
  const localPath = pdf.file?.path ?? '';
  const filename = pdf.file?.name ?? '';

  useEffect(() => {
    if (localPath && isConnected) validateDocument({ local_path: localPath, filename });
    // Only when the file or the connection changes: validateDocument is stable and filename follows localPath
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localPath, isConnected]);

  const handlePickFile = async (given?: PickedFile): Promise<void> => {
    resetValidateStatus();
    await pdf.pick(given);
  };

  return {
    isConnected,
    pdf,
    localPath,
    filename,
    validateStatus,
    validateResponse,
    signatures: validateResponse?.signatures ?? [],
    overallValid: validateResponse?.valid ?? false,
    handlePickFile,
  };
};
