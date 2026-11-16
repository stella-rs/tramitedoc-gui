import type { JSX } from 'react';
import type { PageHeaderProps } from './types';

// Page title, description and actions
export const PageHeader = ({ title, description, actions }: PageHeaderProps): JSX.Element => (
  <div className="mb-8 flex flex-wrap items-start justify-between gap-3">
    <div className="space-y-1.5">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {description && <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>}
    </div>
    {actions && <div className="flex items-center gap-2">{actions}</div>}
  </div>
);
