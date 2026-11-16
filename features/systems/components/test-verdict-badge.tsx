import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { verdict } from '../lib/test-runs';
import type { TestVerdictBadgeProps } from '../types';

export const TestVerdictBadge = ({ state }: TestVerdictBadgeProps): JSX.Element => {
  const v = verdict(state);
  if (v === 'running')
    return (
      <Badge variant="secondary">
        <Loader2 size={11} className="animate-spin" /> Ejecutando
      </Badge>
    );
  return v === 'pass' ? (
    <Badge variant="success">
      <CheckCircle2 size={11} /> Correcta
    </Badge>
  ) : (
    <Badge variant="destructive">
      <XCircle size={11} /> Falló
    </Badge>
  );
};
