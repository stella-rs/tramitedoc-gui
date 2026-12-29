'use client';

import { LayoutGrid, List, type LucideIcon } from 'lucide-react';
import type { JSX } from 'react';
import type { ViewMode, ViewModeState } from '@/hooks/types';
import { cn } from '@/lib/utils';

const OPTIONS: { value: ViewMode; icon: LucideIcon; label: string }[] = [
  { value: 'list', icon: List, label: 'Lista' },
  { value: 'cards', icon: LayoutGrid, label: 'Tarjetas' },
];

// List / cards switch, sized for a table's header row
export const ViewToggle = ({ mode, setMode }: ViewModeState): JSX.Element => (
  <div role="group" aria-label="Tipo de vista" className="inline-flex shrink-0 gap-0.5 rounded-md bg-muted p-0.5 align-middle">
    {OPTIONS.map(({ value, icon: Icon, label }) => (
      <button key={value} type="button" title={label} aria-label={label} aria-pressed={mode === value} onClick={(): void => setMode(value)} className={cn('flex size-6 items-center justify-center rounded transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50', mode === value ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
        <Icon size={14} />
      </button>
    ))}
  </div>
);

// The cards view's header: looks like the table's header row, so the switch stays in place
export const CardsHeader = ({ title, view }: { title: string; view: ViewModeState }): JSX.Element => (
  <div className="flex items-center justify-between gap-3 rounded-lg border bg-card px-4 py-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
    {title}
    <ViewToggle {...view} />
  </div>
);
