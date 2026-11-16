import { ChevronRight } from 'lucide-react';
import type { JSX } from 'react';
import type { SystemStatTileProps } from '../types';

// A summary figure that opens the tab with the details
export const SystemStatTile = ({ label, value, hint, icon, onClick }: SystemStatTileProps): JSX.Element => (
  <button type="button" onClick={onClick} className="group flex min-w-0 items-start gap-3 rounded-xl border bg-background p-4 text-left transition-colors outline-none hover:border-brand/40 hover:bg-surface focus-visible:ring-3 focus-visible:ring-ring/50">
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">{icon}</span>
    <span className="min-w-0 flex-1 space-y-0.5">
      <span className="block text-xs text-muted-foreground">{label}</span>
      <span className="block text-lg leading-tight font-semibold tracking-tight">{value}</span>
      <span className="block truncate text-xs text-muted-foreground">{hint}</span>
    </span>
    <ChevronRight size={16} aria-hidden className="mt-1 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
  </button>
);
