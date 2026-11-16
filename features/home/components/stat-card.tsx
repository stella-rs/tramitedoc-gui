import { ArrowUpRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import type { JSX } from 'react';
import type { StatCardProps } from '../types';

// Home metric tile: icon, label, big figure and a caption; links to its section when `to` is set
export const StatCard = ({ icon: Icon, title, to, loading, value, children }: StatCardProps): JSX.Element => {
  const body = (
    <div className="group relative flex h-full flex-col gap-5 rounded-xl border bg-background p-5 transition-colors hover:border-brand/60">
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
          <Icon size={22} />
        </span>
        {to && <ArrowUpRight aria-hidden="true" size={16} className="text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />}
      </div>
      <div className="space-y-1.5">
        <p className="text-sm text-muted-foreground">{title}</p>
        <div className="text-3xl leading-none font-semibold tracking-tight tabular-nums">{loading ? <Loader2 size={22} className="animate-spin text-brand" /> : value}</div>
        {children && <div className="pt-1 text-xs leading-5 text-muted-foreground">{children}</div>}
      </div>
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
