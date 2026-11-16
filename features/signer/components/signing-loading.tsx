import { Loader2 } from 'lucide-react';
import type { JSX } from 'react';

// Shown while the agent signs
export const SigningLoading = (): JSX.Element => (
  <div className="flex flex-col items-center justify-center space-y-4 py-10 text-center">
    <Loader2 size={48} className="animate-spin text-brand" />
    <div className="space-y-2">
      <h3 className="text-lg font-bold">Firmando Documento</h3>
      <p className="text-sm text-muted-foreground">Por favor, espera un momento mientras procesamos la firma digital...</p>
    </div>
  </div>
);
