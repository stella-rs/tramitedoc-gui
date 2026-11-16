import { AlertCircle } from 'lucide-react';
import type { JSX } from 'react';
import type { SigningErrorProps } from '../types';

// The agent could not sign: its message, or a generic one
export const SigningError = ({ message }: SigningErrorProps): JSX.Element => (
  <div className="flex flex-col items-center justify-center space-y-4 py-10 text-center">
    <div className="rounded-full bg-destructive/10 p-4 text-destructive">
      <AlertCircle size={48} />
    </div>
    <div className="space-y-2">
      <h3 className="text-lg font-bold text-destructive">Error al Firmar</h3>
      <p className="mx-auto max-w-xs text-sm text-muted-foreground">{message || 'Hubo un problema al procesar la firma digital. Por favor, intenta de nuevo.'}</p>
    </div>
  </div>
);
