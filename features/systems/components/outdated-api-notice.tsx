import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import { OUTDATED_API_MESSAGE } from '../lib/slug';
import type { OutdatedApiNoticeProps } from '../types';

// The API answered without the 2.x console fields or endpoints: it must be restarted/updated
export const OutdatedApiNotice = ({ message = OUTDATED_API_MESSAGE, suffix, className }: OutdatedApiNoticeProps): JSX.Element => (
  <p role="alert" className={cn('rounded-lg border border-warning/20 bg-warning/10 p-3 text-sm text-warning', className)}>
    {message}
    {suffix ? ` ${suffix}` : null}
  </p>
);
