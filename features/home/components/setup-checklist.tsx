import Link from 'next/link';
import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import type { SetupChecklistProps } from '../types';
import { StepDoneIcon } from './home-icons';

// Onboarding: the four steps to sign from a system, ticked off from what already exists
export const SetupChecklist = ({ steps }: SetupChecklistProps): JSX.Element => {
  const done = steps.filter((s) => s.done).length;
  return (
    <section aria-labelledby="setup-title" className="rounded-xl border bg-background">
      <header className="space-y-3 border-b px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="setup-title" className="text-sm font-semibold">
            Puesta en marcha
          </h2>
          <span className="text-xs text-muted-foreground tabular-nums">
            {done} de {steps.length}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done} aria-label="Progreso de la puesta en marcha">
          <div className="h-full rounded-full bg-linear-to-r from-brand to-brand-vivid transition-[width]" style={{ width: `${(done / steps.length) * 100}%` }} />
        </div>
      </header>
      <ol className="space-y-1 p-2">
        {steps.map(
          (s, i): JSX.Element => (
            <li key={s.id}>
              <Link href={s.to} className="flex gap-3 rounded-lg p-3 outline-none hover:bg-accent/50 focus-visible:bg-accent/50">
                {s.done ? (
                  <StepDoneIcon size={22} className="shrink-0 text-success" />
                ) : (
                  <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full border-2 border-dashed border-input text-[11px] font-semibold text-muted-foreground">{i + 1}</span>
                )}
                <span className="min-w-0">
                  <span className={cn('block text-sm font-medium', s.done && 'text-muted-foreground line-through decoration-muted-foreground/40')}>{s.title}</span>
                  <span className="block text-xs leading-5 text-muted-foreground">{s.detail}</span>
                </span>
              </Link>
            </li>
          ),
        )}
      </ol>
    </section>
  );
};
