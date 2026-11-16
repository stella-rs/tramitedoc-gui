import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { keyStatus } from '../lib/key-status';
import type { KeyStatus, KeyStatusBadgeProps } from '../types';

const LABELS: Record<KeyStatus, { label: string; variant: 'success' | 'warning' | 'destructive' }> = {
  active: { label: 'Activa', variant: 'success' },
  expired: { label: 'Vencida', variant: 'warning' },
  revoked: { label: 'Revocada', variant: 'destructive' },
};

export const KeyStatusBadge = ({ apiKey }: KeyStatusBadgeProps): JSX.Element => {
  const { label, variant } = LABELS[keyStatus(apiKey)];
  return <Badge variant={variant}>{label}</Badge>;
};
