import type { JSX } from 'react';
import { Badge } from '@/components/ui/badge';
import { TEMPLATE_SYNC_LABELS } from '../lib/document-templates';
import type { TemplateSyncBadgeProps } from '../types';

const VARIANT = { synced: 'success', pending: 'warning', sgd_only: 'secondary', none: 'outline' } as const;

// Where a type's template stands in the SGD
export const TemplateSyncBadge = ({ state }: TemplateSyncBadgeProps): JSX.Element => <Badge variant={VARIANT[state]}>{TEMPLATE_SYNC_LABELS[state]}</Badge>;
