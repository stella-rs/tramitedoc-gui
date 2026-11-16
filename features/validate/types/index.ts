import type { PickedFile } from '@/lib/types';
import type { ReactNode } from 'react';
import type { UseAgentPdfResult } from '@/features/signer/types';
import type { ValidateResponse, ValidateStatus, ValidatedSignature } from '@/features/agent/types';

// What ValidateView renders, prepared by useValidateView
export interface ValidateViewModel {
  isConnected: boolean;
  pdf: UseAgentPdfResult;
  localPath: string;
  filename: string;
  validateStatus: ValidateStatus;
  validateResponse: ValidateResponse | null;
  signatures: ValidatedSignature[];
  overallValid: boolean;
  handlePickFile: (given?: PickedFile) => Promise<void>;
}

export interface ValidateContentProps {
  view: ValidateViewModel;
}

export interface SignatureCardProps {
  sig: ValidatedSignature;
}

export interface ValidateCenteredProps {
  children: ReactNode;
}
