'use client';

import { KeyRound, Loader2, Plus } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { KeyCreateDialog } from '@/features/systems/components/key-create-dialog';
import { KeyDomainsDialog } from '@/features/systems/components/key-domains-dialog';
import { KeyEditDialog } from '@/features/systems/components/key-edit-dialog';
import { useTenantSgd } from '../hooks/use-tenant-sgd';
import type { TenantSgdProps } from '../types';
import { reportFor } from '../lib/sgd-sync';
import { SgdKeyCard } from './sgd-key-card';

// SGD tab: the credential (API key) the entity's sgd-api signs with; another one can be created to rotate it
export const TenantSgd = ({ tenant, keys, loading, onChanged, reports }: TenantSgdProps): JSX.Element => {
  const s = useTenantSgd(keys, onChanged);
  const sgdOf = { id: tenant.id, name: tenant.name };

  return (
    <section aria-label="Credencial del SGD" className="space-y-4">
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 size={18} className="animate-spin text-brand" />
        </div>
      ) : s.keys.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-dashed p-8 text-center">
          <span className="rounded-full bg-brand-soft p-3 text-brand">
            <KeyRound size={22} />
          </span>
          <p className="font-medium">La entidad aún no tiene credencial del SGD</p>
          <p className="text-xs text-muted-foreground">Crea la API key con la que el sgd-api de «{tenant.name}» firma: sus usuarios entran con el Zitadel de la entidad y usan sus certificados.</p>
          <Button className="gap-1.5" onClick={(): void => s.setCreating(true)}>
            <Plus size={14} /> Crear credencial del SGD
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-2xl text-sm text-muted-foreground">El sgd-api de la entidad firma con la credencial «En uso» (la más reciente activa). Para rotarla, crea otra, cámbiala en el sgd-api y revoca la anterior.</p>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={(): void => s.setCreating(true)}>
              <Plus size={14} /> Crear otra credencial
            </Button>
          </div>
          <div className="space-y-3">
            {s.keys.map((k) => (
              <SgdKeyCard key={k.id} apiKey={k} current={k.id === s.currentId} report={reportFor(reports, k.id)} onEdit={(): void => s.setEditing(k)} onDomains={(): void => s.setDomainsOf(k)} onRevoke={(): void => s.setRevoking(k)} />
            ))}
          </div>
        </>
      )}

      <KeyCreateDialog open={s.creating} onOpenChange={s.setCreating} onCreated={onChanged} sgdOf={sgdOf} />
      <KeyEditDialog apiKey={s.editing} onClose={(): void => s.setEditing(null)} onSaved={onChanged} />
      <KeyDomainsDialog apiKey={s.domainsOf} onClose={s.closeDomains} />
      <ConfirmDialog
        open={!!s.revoking}
        onOpenChange={(o): void => (!o ? s.setRevoking(null) : undefined)}
        title="Revocar credencial"
        destructive
        confirmLabel="Revocar"
        description={
          <p>
            «{s.revoking?.name}» dejará de poder firmar de inmediato. <strong>No se puede deshacer</strong>: el sgd-api que la use necesitará una credencial nueva.
          </p>
        }
        onConfirm={s.confirmRevoke}
      />
    </section>
  );
};
