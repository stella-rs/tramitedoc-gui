'use client';

import { Loader2, Pencil, Plus, RefreshCcw, Trash2 } from 'lucide-react';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Select } from '@/components/ui/form';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { formatDateTime } from '@/lib/format';
import { useProfilesPage } from '../hooks/use-profiles-page';
import { ProfileEditorDialog } from './profile-editor-dialog';

// /profile: signing profiles, global or per system
export const ProfilesPage = (): JSX.Element => {
  const page = useProfilesPage();

  return (
    <div>
      <PageHeader
        title="Perfiles de firma"
        description="Parámetros de firma reutilizables (nivel, TSA, motivo, páginas, posición del sello), globales o por sistema: el equivalente al param del agente automatizado de Firma Perú."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={page.reload} disabled={page.loading}>
              <RefreshCcw size={14} className={page.loading ? 'animate-spin' : undefined} /> Actualizar
            </Button>
            <Button size="sm" className="gap-1.5" onClick={page.openCreate}>
              <Plus size={14} /> Nuevo perfil
            </Button>
          </>
        }
      />

      <div className="mb-4 flex items-center gap-2">
        <label htmlFor="profile-scope" className="text-xs font-semibold text-muted-foreground">
          Mostrar
        </label>
        <Select id="profile-scope" className="h-8 w-auto min-w-48 text-xs" value={page.scope} onChange={(e): void => page.setScope(e.target.value)}>
          <option value="">Todos los perfiles</option>
          <option value="global">Solo globales</option>
          {page.owners.map((k) => (
            <option key={k.id} value={k.id}>
              {k.name}
            </option>
          ))}
        </Select>
      </div>

      <ApiErrorAlert error={page.error} className="mb-4" />

      <Table>
        <THead>
          <tr>
            <Th>Perfil</Th>
            <Th>Sistema</Th>
            <Th>Tipo</Th>
            <Th>Nivel</Th>
            <Th>Páginas</Th>
            <Th>Posición</Th>
            <Th>Actualizado</Th>
            <Th className="text-right">Acciones</Th>
          </tr>
        </THead>
        <tbody>
          {page.initialLoading ? (
            <EmptyRow colSpan={8}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : page.rows.length === 0 ? (
            <EmptyRow colSpan={8}>No hay perfiles para este filtro.</EmptyRow>
          ) : (
            page.rows.map(({ profile: p, owner, ownerKnown, kind, pages, position }) => (
              <Tr key={p.id}>
                <Td>
                  <p className="font-semibold">{p.name}</p>
                  {p.reason && <p className="max-w-56 truncate text-[11px] text-muted-foreground">{p.reason}</p>}
                </Td>
                <Td>{owner === null ? <Badge variant="outline">Global</Badge> : ownerKnown ? owner : <code className="text-[11px]">{owner}</code>}</Td>
                <Td className="text-xs">{kind}</Td>
                <Td>
                  <Badge variant="secondary">{p.signature_level}</Badge>
                </Td>
                <Td className="text-xs">{pages}</Td>
                <Td className="font-mono text-xs whitespace-nowrap">{position}</Td>
                <Td className="text-xs whitespace-nowrap">{formatDateTime(p.updated_at)}</Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-8" title="Editar" onClick={(): void => page.openEdit(p)}>
                      <Pencil size={14} />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-8 text-destructive" title="Eliminar" onClick={(): void => page.askDelete(p)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>
      {page.total !== null && <p className="mt-2 text-xs text-muted-foreground">{page.total} perfil(es).</p>}

      <ProfileEditorDialog target={page.editor} owners={page.owners} onClose={page.closeEditor} onSaved={page.reload} />
      <ConfirmDialog
        open={!!page.deleting}
        onOpenChange={(o): void => {
          if (!o) page.askDelete(null);
        }}
        title="Eliminar perfil"
        destructive
        confirmLabel="Eliminar"
        description={<p>Los sistemas que firman con «{page.deleting?.name}» (profile_id) dejarán de poder usarlo.</p>}
        onConfirm={page.confirmDelete}
      />
    </div>
  );
};
