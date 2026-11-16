import type { JSX } from 'react';
import type { SettingsRowProps } from '../types';

// One label and its monospace value
export const SettingsRow = ({ label, value }: SettingsRowProps): JSX.Element => (
  <div className="flex flex-wrap justify-between gap-2 border-b py-1.5 text-xs last:border-0">
    <span className="text-muted-foreground">{label}</span>
    <code className="font-mono break-all">{value || '—'}</code>
  </div>
);
