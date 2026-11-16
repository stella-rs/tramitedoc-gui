import type { JSX } from 'react';
import type { SystemFactCardProps } from '../types';

// One titled group of the system's facts
export const SystemFactCard = ({ title, icon, action, children }: SystemFactCardProps): JSX.Element => (
  <section className="flex flex-col gap-4 rounded-xl border bg-background p-5">
    <div className="flex items-center justify-between gap-2">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <span className="text-brand">{icon}</span> {title}
      </h3>
      {action}
    </div>
    <dl className="grid gap-4">{children}</dl>
  </section>
);
