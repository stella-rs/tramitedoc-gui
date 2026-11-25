'use client';

import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useMemo, useState, type JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox, Field, Select } from '@/components/ui/form';
import { useCreateSgdProfiles } from '../hooks/use-create-sgd-profiles';
import { missingPresets, SGD_PRESETS } from '../lib/sgd-presets';
import type { SgdPresetsDialogProps } from '../types';

// Creates the ready-made SGD profiles (one per document type, V°B° and Recibido) for an entity's SGD or as globals
export const SgdPresetsDialog = ({ open, onOpenChange, owners, existing, defaultKeyId, onCreated }: SgdPresetsDialogProps): JSX.Element => {
  const [owner, setOwner] = useState<string>(defaultKeyId ?? '');
  const [unchecked, setUnchecked] = useState<Set<string>>(new Set());
  const run = useCreateSgdProfiles();
  const keyId = owner || null;

  const available = useMemo(() => missingPresets(SGD_PRESETS, existing, keyId), [existing, keyId]);
  const chosen = available.filter((p) => !unchecked.has(p.id));
  const done = run.results.length > 0 && !run.creating;

  const close = (): void => {
    run.reset();
    setUnchecked(new Set());
    onOpenChange(false);
  };

  const toggle = (id: string): void =>
    setUnchecked((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const create = async (): Promise<void> => {
    if ((await run.create(chosen, keyId)) > 0) onCreated();
  };

  return (
    <Dialog open={open} onOpenChange={(o): void => (o ? onOpenChange(true) : run.creating ? undefined : close())}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Perfiles del SGD</DialogTitle>
          <DialogDescription>Un perfil de firma por tipo de documento del SGD, con el sello a la derecha del bloque «Documento firmado digitalmente por» de su plantilla, más Visto bueno y Recibido. Luego se pueden ajustar uno por uno.</DialogDescription>
        </DialogHeader>

        <Field label="Para" htmlFor="sgd-owner" hint="Los perfiles globales los puede usar el SGD de cualquier entidad.">
          <Select id="sgd-owner" value={owner} disabled={run.creating || done} onChange={(e): void => setOwner(e.target.value)}>
            <option value="">Global (todas las entidades)</option>
            {owners.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
                {k.is_active ? '' : ' (revocada)'}
              </option>
            ))}
          </Select>
        </Field>

        {done ? (
          <ul className="space-y-1.5 rounded-lg border p-3">
            {run.results.map((r) => (
              <li key={r.name} className="flex items-start gap-2 text-sm">
                {r.error ? <XCircle size={16} className="mt-0.5 shrink-0 text-destructive" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success" />}
                <span>
                  {r.name}
                  {r.error && <span className="block text-xs text-destructive">{r.error}</span>}
                </span>
              </li>
            ))}
          </ul>
        ) : available.length === 0 ? (
          <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">Ya existen todos los perfiles del SGD para esta opción.</p>
        ) : (
          <div className="space-y-3 rounded-lg border p-3">
            {available.map((p) => (
              <Checkbox key={p.id} label={p.name} description={p.description} checked={!unchecked.has(p.id)} disabled={run.creating} onChange={(): void => toggle(p.id)} />
            ))}
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={close} disabled={run.creating}>
            {done ? 'Cerrar' : 'Cancelar'}
          </Button>
          {!done && (
            <Button type="button" className="gap-1.5" onClick={(): void => void create()} disabled={run.creating || chosen.length === 0}>
              {run.creating && <Loader2 size={14} className="animate-spin" />}
              {run.creating ? `Creando ${run.results.length + 1} de ${chosen.length}…` : `Crear ${chosen.length} perfil(es)`}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
