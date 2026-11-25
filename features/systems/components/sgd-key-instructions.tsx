import type { JSX } from 'react';
import { CopyButton } from '@/components/ui/copy-button';
import type { SgdKeyInstructionsProps } from '../types';

// Where an SGD credential goes: the entity's sgd-api environment
export const SgdKeyInstructions = ({ apiUrl }: SgdKeyInstructionsProps): JSX.Element => (
  <div className="space-y-2 rounded-lg border bg-surface p-3 text-xs">
    <p className="font-medium">
      Pégala en <code className="font-mono">APP__TRAMITEDOC__API_KEY</code> del sgd-api de la entidad.
    </p>
    <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
      <span>
        Y en <code className="font-mono text-foreground">APP__TRAMITEDOC__API_URL</code>:
      </span>
      <code className="min-w-0 truncate rounded border bg-background px-2 py-1 font-mono text-foreground">{apiUrl || '—'}</code>
      {apiUrl && <CopyButton value={apiUrl} label="Copiar" />}
    </div>
  </div>
);
