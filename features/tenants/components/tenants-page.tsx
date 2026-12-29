'use client';

import { ChevronRight, Loader2, Pencil, Plus, RefreshCcw, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState, type JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/form';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { useRowLink } from '@/hooks/use-row-link';
import { formatDateTime } from '@/lib/format';
import { useDeleteTenant } from '../hooks/use-delete-tenant';
import { useTenantsPage } from '../hooks/use-tenants-page';
import { tenantPath } from '../lib/tenant-slug';
import type { Tenant } from '../types';
import { TenantDialog } from './tenant-dialog';
import { TenantsHelp } from './tenants-help';

// /tenant: entities, each with its own Zitadel; their systems and certificates belong to them
export const TenantsPage = (): JSX.Element => {
  const { query, rows, search, setSearch, error } = useTenantsPage();
  const { remove } = useDeleteTenant();
  const openRow = useRowLink();
  const [dialog, setDialog] = useState<{ open: boolean; tenant: Tenant | null }>({ open: false, tenant: null });
  const [removing, setRemoving] = useState<Tenant | null>(null);
  const total = query.data?.total ?? 0;

  return (
    <div>
      <PageHeader
        title="Entidades"
        description="Cada entidad tiene su propio Zitadel y su SGD. Su credencial del SGD, sus logos, certificados y plantillas de prueba se gestionan en su página."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={query.reload} disabled={query.loading}>
              <RefreshCcw size={14} className={query.loading ? 'animate-spin' : undefined} /> Actualizar
            </Button>
            <Button size="sm" className="gap-1.5" onClick={(): void => setDialog({ open: true, tenant: null })}>
              <Plus size={14} /> Nueva entidad
            </Button>
          </>
        }
      />
      <ApiErrorAlert error={error} className="mb-4" />
      <TenantsHelp />

      <div className="mb-4">
        <Input className="h-8 w-64 text-xs" placeholder="Buscar nombre o issuer…" value={search} onChange={(e): void => setSearch(e.target.value)} />
      </div>

      <Table>
        <THead>
          <tr>
            <Th>Entidad</Th>
            <Th>Zitadel (issuer)</Th>
            <Th>Audiencias</Th>
            <Th>DNI</Th>
            <Th>Estado</Th>
            <Th>Actualizada</Th>
            <Th className="text-right">Acciones</Th>
          </tr>
        </THead>
        <tbody>
          {query.loading && !query.data ? (
            <EmptyRow colSpan={7}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : rows.length === 0 ? (
            <EmptyRow colSpan={7}>{total ? 'Ninguna entidad coincide con la búsqueda.' : 'Aún no hay entidades.'}</EmptyRow>
          ) : (
            rows.map((t) => {
              const href = tenantPath(t);
              return (
                <Tr key={t.id} className={href ? 'group cursor-pointer' : undefined} onClick={href ? (e): void => openRow(e, href) : undefined}>
                  <Td>
                    {href ? (
                      <Link href={href} className="inline-flex items-center gap-1 rounded-sm font-semibold outline-none group-hover:underline focus-visible:ring-3 focus-visible:ring-ring/50" title="Ver el SGD, logos, plantillas, certificados y pruebas de la entidad">
                        {t.name}
                        <ChevronRight size={14} aria-hidden="true" className="text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100" />
                      </Link>
                    ) : (
                      <p className="font-semibold">{t.name}</p>
                    )}
                    <p className="font-mono text-[11px] text-muted-foreground" title={`ID: ${t.id}`}>
                      {t.slug}
                    </p>
                  </Td>
                  <Td className="max-w-64 truncate font-mono text-xs" title={t.issuer}>
                    {t.issuer}
                  </Td>
                  <Td className="max-w-48 truncate font-mono text-xs" title={t.audiences.join('\n')}>
                    {t.audiences.join(', ')}
                  </Td>
                  <Td className="font-mono text-xs">{t.dni_claim}</Td>
                  <Td>
                    <Badge variant={t.is_active ? 'secondary' : 'outline'}>{t.is_active ? 'Activa' : 'Desactivada'}</Badge>
                  </Td>
                  <Td className="text-xs whitespace-nowrap">{formatDateTime(t.updated_at)}</Td>
                  <Td>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="size-8" title="Editar" onClick={(): void => setDialog({ open: true, tenant: t })}>
                        <Pencil size={14} />
                      </Button>
                      <Button variant="ghost" size="icon" className="size-8 text-destructive" title="Eliminar" onClick={(): void => setRemoving(t)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </Td>
                </Tr>
              );
            })
          )}
        </tbody>
      </Table>
      {query.data && <p className="mt-2 text-xs text-muted-foreground">{rows.length === total ? `${total} entidad(es).` : `${rows.length} de ${total} entidad(es).`}</p>}

      <TenantDialog open={dialog.open} tenant={dialog.tenant} onClose={(): void => setDialog({ open: false, tenant: null })} onSaved={query.reload} />
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o): void => (o ? undefined : setRemoving(null))}
        title="Eliminar entidad"
        destructive
        confirmLabel="Eliminar"
        description={<p>«{removing?.name}» se elimina. Solo se puede si ya no tiene credenciales del SGD ni certificados; si los tiene, desactívala o revócalos antes.</p>}
        onConfirm={async (): Promise<string | null> => {
          const failure = removing ? await remove(removing.id) : null;
          if (!failure) query.reload();
          return failure;
        }}
      />
    </div>
  );
};
