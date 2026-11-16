import Link from 'next/link';
import type { JSX } from 'react';
import type { StatCardProps } from '../types';

// Home tile: icon, title and figures; links to its section when `to` is set
export const StatCard = ({ icon: Icon, title, to, children }: StatCardProps): JSX.Element => {
  const body = (
    <div className="group flex h-full flex-col gap-4 rounded-xl border bg-background p-5 transition-colors hover:border-brand">
      <div className="flex items-center gap-3 text-sm text-muted-foreground transition-colors group-hover:text-brand">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
          <Icon aria-hidden="true" size={20} />
        </span>
        {title}
      </div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
  return to ? (
    <Link href={to} className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      {body}
    </Link>
  ) : (
    body
  );
};
