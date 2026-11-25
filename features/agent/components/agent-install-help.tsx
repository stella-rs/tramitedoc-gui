'use client';

import { useState, type JSX } from 'react';
import { CopyButton } from '@/components/ui/copy-button';
import { Input } from '@/components/ui/form';
import { useOrigin } from '@/hooks/use-origin';
import { agentInstallCommands, SGD_ORIGIN_PLACEHOLDER } from '../lib/install-commands';

// How to install (or reinstall) the agent so it accepts the SGD and this console (allowed_origins)
export const AgentInstallHelp = (): JSX.Element => {
  const origin = useOrigin();
  const [sgdOrigin, setSgdOrigin] = useState('');
  const commands = agentInstallCommands(sgdOrigin, origin);

  return (
    <div className="space-y-3 rounded-md border bg-muted/40 p-3 text-left text-xs text-muted-foreground">
      <p>
        Si no está instalado, o ya corre pero rechaza este origen (el navegador no muestra su HTTP 403, solo el fallo de conexión), instálalo indicando en <code className="font-mono text-foreground">ORIGINS</code> el SGD de la entidad y esta consola (<code className="font-mono text-foreground">{origin || 'su origen'}</code>):
      </p>
      <label className="block space-y-1">
        <span>Origen del SGD</span>
        <Input className="h-8 font-mono text-xs" placeholder={SGD_ORIGIN_PLACEHOLDER} value={sgdOrigin} onChange={(e): void => setSgdOrigin(e.target.value)} />
      </label>
      {!commands && <p>Escribe el origen del SGD de la entidad (por ejemplo, https://sgd.redorange.net.pe) para generar el comando. Si lo dejas fuera, el agente dejará de atender a ese SGD.</p>}
      {commands &&
        [
          { label: 'Linux y macOS', command: commands.unix },
          { label: 'Windows (instalador)', command: commands.windows },
        ].map((c) => (
          <div key={c.label} className="space-y-1">
            <p className="font-medium text-foreground">{c.label}</p>
            <div className="flex items-start gap-2">
              <code className="min-w-0 flex-1 rounded border bg-background px-2 py-1.5 font-mono text-[11px] break-all text-foreground select-all">{c.command}</code>
              <CopyButton value={c.command} label="Copiar" />
            </div>
          </div>
        ))}
    </div>
  );
};
