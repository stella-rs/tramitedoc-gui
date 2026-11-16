import type { JSX } from 'react';
import type { SettingsSectionProps } from '../types';

// Card with a title, an optional description and its content
export const SettingsSection = ({ title, description, children }: SettingsSectionProps): JSX.Element => (
  <section className="space-y-4 rounded-xl border bg-card p-5">
    <div className="space-y-1">
      <h2 className="text-sm font-bold">{title}</h2>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
    </div>
    {children}
  </section>
);
