import { AlertTriangle, ShieldCheck, ShieldX } from 'lucide-react';
import type { JSX } from 'react';
import type { TestSignResultProps } from '../types';

// Outcome of a server test signature, always flagged as having no legal value
export const TestSignResult = ({ result, summary }: TestSignResultProps): JSX.Element => {
  const valid = !!result.validation?.valid;
  return (
    <div className="space-y-2">
      <p role="note" className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm font-bold text-warning">
        <AlertTriangle size={16} className="shrink-0" /> Firma de prueba: no tiene validez
      </p>
      {result.ok && (
        <div className="space-y-1 rounded-lg border p-3 text-xs text-muted-foreground">
          <p className={`flex items-center gap-1.5 font-medium ${valid ? 'text-success' : 'text-destructive'}`}>
            {valid ? <ShieldCheck size={14} /> : <ShieldX size={14} />}
            {valid ? 'La firma de prueba es íntegra (la CA de prueba no es de confianza a propósito).' : result.validation?.message || 'La validación del PDF firmado no pasó.'}
          </p>
          {summary.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )}
    </div>
  );
};
