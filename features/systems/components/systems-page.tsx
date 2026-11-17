'use client';

import { Ban, ChevronRight, Globe, Loader2, Pencil, Plus, RefreshCcw } from 'lucide-react';
import type { JSX, KeyboardEvent, MouseEvent } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { formatDateTime } from '@/lib/format';
import { useSystemsPage } from '../hooks/use-systems-page';
import { systemPath } from '../lib/slug';
import { KeyCreateDialog } from './key-create-dialog';
import { KeyDomainsDialog } from './key-domains-dialog';
import { KeyEditDialog } from './key-edit-dialog';
import { KeyStatusBadge } from './key-status-badge';
import { OutdatedApiNotice } from './outdated-api-notice';

// Runs a row action without also opening the row
const stop =
  (action: () => void) =>
  (e: MouseEvent): void => {
    e.stopPropagation();
    action();
  };

// /system: every system's credential, with create/edit/domains/revoke; a row opens /system/<slug>
export const SystemsPage = (): JSX.Element => {
  const page = useSystemsPage();

  return (
    <div>
      <PageHeader
        title="Sistemas"
        description="Cada sistema que firma con la API tiene su credencial (API key), como en el agente automatizado de Firma Perú."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={page.reload} disabled={page.loading}>
              <RefreshCcw size={14} className={page.loading ? 'animate-spin' : undefined} /> Actualizar
            </Button>
            <Button size="sm" className="gap-1.5" onClick={(): void => page.setCreating(true)}>
              <Plus size={14} /> Nuevo sistema
            </Button>
          </>
        }
      />
      <ApiErrorAlert error={page.error} className="mb-4" />
      {page.outdated && <OutdatedApiNotice className="mb-4" />}

      <Table>
        <THead>
          <tr>
            <Th>Sistema</Th>
            <Th>Entidad</Th>
            <Th>Estado</Th>
            <Th>Dominios</Th>
            <Th>Firmante</Th>
            <Th>Creada</Th>
            <Th>Último uso</Th>
            <Th>Vence</Th>
            <Th className="text-right">Acciones</Th>
          </tr>
        </THead>
        <tbody>
          {page.loading && !page.loaded ? (
            <EmptyRow colSpan={9}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : page.keys.length === 0 ? (
            <EmptyRow colSpan={9}>Aún no hay sistemas registrados.</EmptyRow>
          ) : (
            page.keys.map((k) => {
              const openable = !!systemPath(k);
              return (
                <Tr
                  key={k.id}
                  tabIndex={openable ? 0 : undefined}
                  aria-label={openable ? `Abrir ${k.name}` : undefined}
                  className={openable ? 'group cursor-pointer focus-visible:bg-surface focus-visible:outline-none' : undefined}
                  onClick={openable ? (): void => page.open(k) : undefined}
                  onKeyDown={(e: KeyboardEvent<HTMLTableRowElement>): void => {
                    if (!openable || e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
                    e.preventDefault();
                    page.open(k);
                  }}
                >
                  <Td>
                    <p className="flex items-center gap-1 font-semibold">
                      {k.name}
                      <ChevronRight size={14} aria-hidden="true" className="text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground" title={`ID: ${k.id}`}>
                      {k.slug || 'sin slug'}
                    </p>
                  </Td>
                  <Td className="text-xs">{page.tenantName(k) || <span className="text-muted-foreground">Zitadel global</span>}</Td>
                  <Td>
                    <KeyStatusBadge apiKey={k} />
                  </Td>
                  <Td>
                    <Badge variant={k.check_domains ? 'secondary' : 'outline'}>{k.check_domains ? 'Valida' : 'No valida'}</Badge>
                  </Td>
                  <Td>
                    <Badge variant={k.require_signer ? 'default' : 'outline'}>{k.require_signer ? 'Zitadel' : 'Opcional'}</Badge>
                  </Td>
                  <Td className="text-xs whitespace-nowrap">{formatDateTime(k.created_at)}</Td>
                  <Td className="text-xs whitespace-nowrap">{formatDateTime(k.last_used_at)}</Td>
                  <Td className="text-xs whitespace-nowrap">{k.expires_at ? formatDateTime(k.expires_at) : 'No vence'}</Td>
                  <Td onClick={(e): void => e.stopPropagation()}>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="size-8" title="Dominios permitidos" onClick={stop((): void => page.setDomainsOf(k))}>
                        <Globe size={14} />
                      </Button>
                      <Button variant="ghost" size="icon" className="size-8" title="Editar" disabled={!k.is_active} onClick={stop((): void => page.setEditing(k))}>
                        <Pencil size={14} />
                      </Button>
                      <Button variant="ghost" size="icon" className="size-8 text-destructive" title="Revocar" disabled={!k.is_active} onClick={stop((): void => page.setRevoking(k))}>
                        <Ban size={14} />
                      </Button>
                    </div>
                  </Td>
                </Tr>
              );
            })
          )}
        </tbody>
      </Table>
      {page.total !== null && <p className="mt-2 text-xs text-muted-foreground">{page.total} sistema(s).</p>}

      <KeyCreateDialog open={page.creating} onOpenChange={page.setCreating} onCreated={page.reload} />
      <KeyEditDialog apiKey={page.editing} onClose={(): void => page.setEditing(null)} onSaved={page.reload} />
      <KeyDomainsDialog apiKey={page.domainsOf} onClose={(): void => page.setDomainsOf(null)} />
      <ConfirmDialog
        open={!!page.revoking}
        onOpenChange={(o): void => (!o ? page.setRevoking(null) : undefined)}
        title="Revocar API key"
        destructive
        confirmLabel="Revocar"
        description={
          <p>
            «{page.revoking?.name}» dejará de poder firmar de inmediato. <strong>No se puede deshacer</strong>: para volver a habilitarlo hay que crear una key nueva.
          </p>
        }
        onConfirm={page.confirmRevoke}
      />
    </div>
  );
};
