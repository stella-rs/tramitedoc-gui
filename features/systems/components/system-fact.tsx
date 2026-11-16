import type { JSX } from 'react';
import type { SystemFactProps } from '../types';

// One labelled value of the system's details
export const SystemFact = ({ label, children }: SystemFactProps): JSX.Element => (
  <div className="min-w-0 space-y-1">
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="text-sm">{children}</dd>
  </div>
);
