import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { SYNC_LABELS } from '../lib/sgd-sync';
import type { SgdSyncBadgeProps } from '../types';

const VARIANT = { synced: 'success', stale: 'warning', never: 'outline' } as const;

// Whether the SGD reported recently (< 26 h), long ago, or never
export const SgdSyncBadge = ({ state }: SgdSyncBadgeProps): JSX.Element => <Badge variant={VARIANT[state]}>{SYNC_LABELS[state]}</Badge>;
