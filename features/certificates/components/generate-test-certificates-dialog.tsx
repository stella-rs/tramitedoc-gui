'use client';

import { BadgePlus, Loader2 } from 'lucide-react';
import { useState, type JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox, Input } from '@/components/ui/form';
import { useGenerateTestCertificates } from '../hooks/use-generate-test-certificates';
import type { GenerateTestCertificatesProps, TestCandidateState } from '../types';
import { NewCertificateKeyDialog } from './new-certificate-key-dialog';

const REASON: Record<TestCandidateState, string> = { ready: '', replace: ' · ya tiene uno: se reemplazará', covered: ' · ya tiene uno subido vigente', 'no-dni': ' · no es un DNI de 8 dígitos' };

// Picks users of the entity's SGD, asks for the key and has the API generate a test certificate for each
export const GenerateTestCertificatesDialog = ({ open, onOpenChange, ...props }: GenerateTestCertificatesProps): JSX.Element => {
  const g = useGenerateTestCertificates(props);
  const [askingKey, setAskingKey] = useState(false);
  const failures = [...new Set(Object.values(g.errors))];

  const close = (): void => {
    g.reset();
    onOpenChange(false);
  };

  const send = async (key: string): Promise<void> => {
    setAskingKey(false);
    if (await g.generate(key)) close();
  };

  return (
    <Dialog open={open} onOpenChange={(o): void => (o ? onOpenChange(true) : g.busy ? undefined : close())}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Generar certificados de prueba</DialogTitle>
          <DialogDescription>Elige usuarios del SGD de «{props.tenant.name}». Cada certificado lleva su DNI y su nombre precedido de «PRUEBA», dura un año y no tiene valor legal.</DialogDescription>
        </DialogHeader>
        <ApiErrorAlert error={g.error} />

        {g.loading ? (
          <Loader2 size={18} className="mx-auto my-6 animate-spin text-brand" />
        ) : g.total === 0 ? (
          !g.error && <p className="rounded-lg border bg-surface p-3 text-xs text-muted-foreground">El SGD aún no envió sus usuarios. Los envía cada 5 minutos, o al momento desde el SGD: Configuración → Firma Digital → Sincronizar.</p>
        ) : (
          <>
            <Input type="search" aria-label="Buscar usuarios" placeholder="Buscar nombre o DNI…" value={g.search} disabled={g.busy} onChange={(e): void => g.setSearch(e.target.value)} />
            {g.ready > 0 && (
              <Checkbox
                className="px-3"
                label={g.search.trim() ? `Seleccionar todos los encontrados (${g.ready})` : `Seleccionar todos (${g.ready})`}
                checked={g.readyChosen === g.ready}
                ref={(el): void => {
                  if (el) el.indeterminate = g.readyChosen > 0 && g.readyChosen < g.ready;
                }}
                disabled={g.busy}
                onChange={g.toggleReady}
              />
            )}
            <ul aria-label="Usuarios del SGD" className="max-h-80 divide-y overflow-y-auto rounded-lg border">
              {g.rows.map(({ user, state }) => (
                <li key={user.dni} className="px-3 py-2">
                  <Checkbox
                    className={state === 'ready' || state === 'replace' ? undefined : 'cursor-not-allowed opacity-60'}
                    label={user.full_name}
                    description={
                      <>
                        <span className="font-mono">{user.dni}</span>
                        {REASON[state]}
                      </>
                    }
                    checked={g.chosen.has(user.dni)}
                    disabled={g.busy || (state !== 'ready' && state !== 'replace')}
                    onChange={(): void => g.toggle(user.dni)}
                  />
                  {g.errors[user.dni] && <p className="mt-1 pl-6.5 text-[11px] text-destructive">{g.errors[user.dni]}</p>}
                </li>
              ))}
              {g.rows.length === 0 && <li className="p-4 text-center text-xs text-muted-foreground">Ningún usuario coincide con la búsqueda.</li>}
            </ul>
            {g.found > g.rows.length && (
              <p className="text-xs text-muted-foreground">
                Se muestran {g.rows.length} de {g.found}: usa el buscador para ver el resto.
              </p>
            )}
          </>
        )}
        {failures.length > 0 && (
          <p role="alert" className="text-xs text-destructive">
            {Object.keys(g.errors).length} sin generar: {failures.join(' ')}
          </p>
        )}

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={close} disabled={g.busy}>
            Cancelar
          </Button>
          <Button type="button" className="gap-2" disabled={g.busy || g.chosen.size === 0} onClick={(): void => setAskingKey(true)}>
            {g.busy ? <Loader2 size={14} className="animate-spin" /> : <BadgePlus size={14} />}
            {g.busy ? `Generando ${g.done} de ${g.chosen.size}` : `Generar ${g.chosen.size || ''}`.trim()}
          </Button>
        </DialogFooter>
        <NewCertificateKeyDialog open={askingKey} count={g.chosen.size} replacing={g.replacing} onConfirm={(key): void => void send(key)} onCancel={(): void => setAskingKey(false)} />
      </DialogContent>
    </Dialog>
  );
};
