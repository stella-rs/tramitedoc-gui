import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import type { TestSignatureSummaryProps } from '../types';

// Signer, DNI and validity of each signature in the signed PDF
export const TestSignatureSummary = ({ result }: TestSignatureSummaryProps): JSX.Element => {
  const sigs = result.validation?.signatures ?? [];
  if (sigs.length === 0) return <span className="text-muted-foreground">—</span>;
  return (
    <ul className="space-y-1">
      {sigs.map((s) => (
        <li key={s.field_name} className="text-xs leading-tight">
          <span className="font-medium">{s.name || s.field_name}</span>
          {s.dni && <span className="text-muted-foreground"> · DNI {s.dni}</span>}
          {s.is_visto_bueno && <span className="text-muted-foreground"> · V°B°</span>}
          <span className={cn('block', s.valid ? 'text-success' : 'text-destructive')}>
            {s.valid ? 'Íntegra y válida' : s.error || 'Inválida'}
            {s.valid && !s.trust_chain_verified && <span className="text-muted-foreground"> · CA de prueba (no confiable, esperado)</span>}
          </span>
        </li>
      ))}
    </ul>
  );
};
