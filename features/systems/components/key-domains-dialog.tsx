'use client';

import { Globe, Loader2, Plus, Trash2 } from 'lucide-react';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/form';
import { formatDateTime } from '@/lib/format';
import { useKeyDomains } from '../hooks/use-key-domains';
import type { KeyDomainsDialogProps } from '../types';

// Allowed domains of a key (applied when check_domains is on)
export const KeyDomainsDialog = ({ apiKey, onClose }: KeyDomainsDialogProps): JSX.Element => {
  const { domains, loading, loaded, loadError, domain, setDomain, busy, error, add, remove } = useKeyDomains(apiKey);
  const editable = !!apiKey?.is_active;

  return (
    <Dialog open={!!apiKey} onOpenChange={(o): void => (!o ? onClose() : undefined)}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Dominios permitidos · {apiKey?.name}</DialogTitle>
          <DialogDescription>{apiKey?.check_domains ? 'La validación de dominios está activa: solo se aceptan PFX de estos dominios.' : 'La validación de dominios está desactivada para este sistema; la lista no se aplica hasta activarla.'}</DialogDescription>
        </DialogHeader>

        {editable && (
          <form onSubmit={add} className="flex gap-2">
            <Input value={domain} onChange={(e): void => setDomain(e.target.value)} placeholder="sgd.example.gob.pe" />
            <Button type="submit" disabled={!domain.trim() || busy !== null} className="gap-1.5">
              {busy === 'add' ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Agregar
            </Button>
          </form>
        )}
        {error && <p className="text-xs text-destructive">{error}</p>}
        <ApiErrorAlert error={loadError} />

        <div className="max-h-72 divide-y overflow-y-auto rounded-lg border">
          {loading && !loaded ? (
            <div className="flex justify-center py-6">
              <Loader2 size={18} className="animate-spin text-brand" />
            </div>
          ) : domains.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">Sin dominios.</p>
          ) : (
            domains.map((d) => (
              <div key={d.domain} className="flex items-center gap-3 px-3 py-2">
                <Globe size={14} className="shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-sm">{d.domain}</p>
                  <p className="text-[11px] text-muted-foreground">Agregado {formatDateTime(d.created_at)}</p>
                </div>
                {editable && (
                  <Button variant="ghost" size="icon" className="size-8 text-destructive" title="Quitar dominio" disabled={busy !== null} onClick={(): void => void remove(d.domain)}>
                    {busy === d.domain ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
