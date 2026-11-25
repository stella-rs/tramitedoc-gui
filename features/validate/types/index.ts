import type { PickedFile } from '@/lib/types';
import type { ReactNode } from 'react';
import type { ValidateStatus, ValidatedSignature } from '@/features/agent/types';
import type { AdminSession } from '@/features/signer/types';
import type { ValidationReport } from '@/features/systems/types';

export type { ValidateStatus };

// Who checks the signatures: the local agent or the server (POST /api/admin/validate-pdf)
export type ValidateSource = 'agent' | 'server';

export interface UseValidatePdfResult {
  status: ValidateStatus;
  report: ValidationReport | null;
  error: string | null;
  validate: (file: PickedFile) => Promise<void>;
  reset: () => void;
}

// What ValidateView renders, prepared by useValidateView
export interface ValidateViewModel {
  source: ValidateSource;
  setSource: (source: ValidateSource) => void;
  session: AdminSession;
  isConnected: boolean;
  file: PickedFile | null;
  filename: string;
  // Opening the file or handing it to the agent failed
  error: string | null;
  reject: (message: string) => void;
  // Copying the PDF to the agent
  staging: boolean;
  validateStatus: ValidateStatus;
  // Error or summary message of the last validation
  message: string | null;
  signatures: ValidatedSignature[];
  overallValid: boolean;
  handlePickFile: (given?: PickedFile) => Promise<void>;
}

export interface ValidateContentProps {
  view: ValidateViewModel;
}

export interface ValidateSourceSwitchProps {
  value: ValidateSource;
  onChange: (source: ValidateSource) => void;
}

export interface SignatureCardProps {
  sig: ValidatedSignature;
}

export interface ValidateCenteredProps {
  children: ReactNode;
}
