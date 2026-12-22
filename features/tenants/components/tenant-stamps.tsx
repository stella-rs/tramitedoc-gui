'use client';

import { Info, Loader2, Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { OutdatedApiNotice } from '@/features/systems/components/outdated-api-notice';
import { STAMP_STYLE_LABELS } from '@/features/profiles/lib/stamp-style';
import { formatDateTime } from '@/lib/format';
import { useTenantStamps } from '../hooks/use-tenant-stamps';
import { stampAuthor, stampPagesSummary, stampPositionSummary } from '../lib/doc-type-stamps';
import type { TenantStampsProps } from '../types';
import { StampDialog } from './stamp-dialog';

const OUTDATED = 'Esta versión de tramitedoc-api aún no tiene sellos por tipo de documento. Actualiza y reinicia la API.';

// Sellos tab: the fixed stamp position of each SGD document type and style, editable here and from the SGD
export const TenantStamps = ({ tenant, types }: TenantStampsProps): JSX.Element => {
  const s = useTenantStamps(tenant, types);

  if (s.outdated) return <OutdatedApiNotice message={OUTDATED} />;

  return (
    <section aria-label="Sellos" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="flex max-w-3xl items-start gap-3 rounded-lg border bg-surface p-3 text-xs text-muted-foreground">
          <Info size={15} className="mt-0.5 shrink-0 text-brand" />
          <span>Dónde va cada sello en los documentos de un tipo. Al firmar, el SGD envía el tipo y tramitedoc aplica esta posición: si es fija, manda sobre la que pida el SGD. El SGD edita estas mismas posiciones (Configuración → Firma Digital → Sellos).</span>
        </p>
        <Button size="sm" className="gap-1.5" disabled={s.emptyCatalog} onClick={s.openNew}>
          <Plus size={14} /> Nueva posición
        </Button>
      </div>
      <ApiErrorAlert error={s.error} />

      {s.emptyCatalog ? (
        <p className="rounded-lg border border-warning/20 bg-warning/10 p-4 text-sm text-warning">El SGD aún no envió sus tipos de documento: sincroniza desde el SGD (Configuración → Firma Digital → Sincronizar).</p>
      ) : (
        <Table>
          <THead>
            <tr>
              <Th>Tipo de documento</Th>
              <Th>Sello</Th>
              <Th>Hojas</Th>
              <Th>Posición (izq. · arriba)</Th>
              <Th>Fija</Th>
              <Th>Último cambio</Th>
              <Th className="text-right">Acciones</Th>
            </tr>
          </THead>
          <tbody>
            {s.loading ? (
              <EmptyRow colSpan={7}>
                <Loader2 size={18} className="mx-auto animate-spin text-brand" />
              </EmptyRow>
            ) : s.rows.length === 0 ? (
              <EmptyRow colSpan={7}>Ningún tipo tiene posición propia: se usa la que envía el SGD o la del motor.</EmptyRow>
            ) : (
              s.rows.map(({ stamp, typeName }) => (
                <Tr key={`${stamp.code}/${stamp.stamp_style}`}>
                  <Td>
                    <p className="font-medium">{typeName || stamp.code}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {stamp.code}
                      {!typeName && ' · ya no está en el catálogo'}
                    </p>
                  </Td>
                  <Td>{STAMP_STYLE_LABELS[stamp.stamp_style] ?? stamp.stamp_style}</Td>
                  <Td>{stampPagesSummary(stamp)}</Td>
                  <Td className="tabular-nums">{stampPositionSummary(stamp)}</Td>
                  <Td>{stamp.locked ? <Lock size={14} aria-label="Fija" className="text-brand" /> : <span className="text-xs text-muted-foreground">Sugerida</span>}</Td>
                  <Td className="text-xs text-muted-foreground">
                    {stampAuthor(stamp.updated_by)} · {formatDateTime(stamp.updated_at)}
                  </Td>
                  <Td className="text-right whitespace-nowrap">
                    <Button variant="ghost" size="icon" className="size-7" title="Editar" onClick={(): void => s.openEdit(stamp)}>
                      <Pencil size={13} />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-7 text-destructive" title="Quitar" onClick={(): void => s.askDelete(stamp)}>
                      <Trash2 size={13} />
                    </Button>
                  </Td>
                </Tr>
              ))
            )}
          </tbody>
        </Table>
      )}

      <StampDialog
        tenant={tenant}
        open={!!s.dialog}
        stamp={s.dialog?.stamp ?? null}
        types={s.types}
        existing={s.rows.map((r) => r.stamp)}
        onClose={s.closeDialog}
        onSaved={(): void => {
          s.reload();
          s.closeDialog();
        }}
      />
      <ConfirmDialog open={!!s.deleting} onOpenChange={(o): void => (!o ? s.cancelDelete() : undefined)} title="Quitar posición" destructive confirmLabel="Quitar" description={<p>Los documentos «{s.deleting?.code}» dejan de tener posición propia para este sello: se usará la que envíe el SGD o la del motor.</p>} onConfirm={s.confirmDelete} />
    </section>
  );
};
