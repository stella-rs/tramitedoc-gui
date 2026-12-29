'use client';

import { usePathname } from 'next/navigation';
import type { JSX } from 'react';
import { BUILD_NAV_ACCESS, currentNavItem } from './nav-items';
import type { PageHeaderProps } from './types';

// Page title with its section icon, description and actions (same look as the sgd-app list header)
export const PageHeader = ({ title, description, actions }: PageHeaderProps): JSX.Element => {
  const Icon = currentNavItem(usePathname(), BUILD_NAV_ACCESS)?.icon;
  return (
    <div className="mb-6 flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        {Icon && (
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/30">
            <Icon size={18} />
          </span>
        )}
        <div className="space-y-0.5">
          <h1 className="text-sm font-bold">{title}</h1>
          {description && <p className="max-w-2xl text-xs leading-5 text-muted-foreground">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">{actions}</div>}
    </div>
  );
};
