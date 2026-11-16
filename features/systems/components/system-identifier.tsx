import type { JSX } from 'react';
import { CopyButton } from '@/components/ui/copy-button';
import type { SystemIdentifierProps } from '../types';

// Monospace identifier with its copy button
export const SystemIdentifier = ({ value, label }: SystemIdentifierProps): JSX.Element => (
  <div className="flex min-w-0 items-center gap-2">
    <code className="min-w-0 truncate rounded-md border bg-surface px-2 py-1 font-mono text-xs" title={value}>
      {value}
    </code>
    <CopyButton value={value} label={label} />
  </div>
);
