import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import type { ServiceRowProps } from '../types';

const DOT: Record<ServiceRowProps['state'], string> = {
  checking: 'animate-pulse bg-warning',
  ok: 'bg-success',
  off: 'bg-muted-foreground/50',
  error: 'bg-destructive',
};

const TEXT: Record<ServiceRowProps['state'], string> = {
  checking: 'text-muted-foreground',
  ok: 'text-success',
  off: 'text-muted-foreground',
  error: 'text-destructive',
};

// One service in the status panel: icon, name, state pill and a detail line
export const ServiceRow = ({ icon: Icon, name, state, label, detail, to }: ServiceRowProps): JSX.Element => {
  const body = (
    <div className="group flex items-center gap-4 px-5 py-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-surface text-foreground/70">
        <Icon size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{name}</p>
        <div className="truncate text-xs text-muted-foreground">{detail}</div>
      </div>
      <span role="status" className={cn('inline-flex shrink-0 items-center gap-1.5 text-xs font-medium', TEXT[state])}>
        <span className={cn('size-2 rounded-full', DOT[state])} />
        {label}
      </span>
      {to && <ChevronRight aria-hidden="true" size={16} className="shrink-0 text-muted-foreground/60 group-hover:text-brand" />}
    </div>
  );
  return to ? (
    <Link href={to} className="block outline-none hover:bg-accent/50 focus-visible:bg-accent/50">
      {body}
    </Link>
  ) : (
    body
  );
};
