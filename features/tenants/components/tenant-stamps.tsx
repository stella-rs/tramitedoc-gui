'use client';

import { Info, Loader2, Lock, Pencil } from 'lucide-react';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Button } from '@/components/ui/button';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { OutdatedApiNotice } from '@/features/systems/components/outdated-api-notice';
import { STAMP_STYLE_LABELS, STAMP_STYLES } from '@/features/profiles/lib/stamp-style';
import { formatDateTime } from '@/lib/format';
import { useTenantStamps } from '../hooks/use-tenant-stamps';
import { stampAuthor, stampPagesSummary, stampPositionSummary } from '../lib/doc-type-stamps';
import type { StampCellProps, TenantStampsProps } from '../types';
import { StampDialog } from './stamp-dialog';

const OUTDATED = 'Esta versión de tramitedoc-api aún no tiene sellos por tipo de documento. Actualiza y reinicia la API.';
const COLUMNS = STAMP_STYLES.length + 2;

// One stamp of a type: its own position, the default one (firma) or none
const StampCell = ({ stamp, style, onOpen }: StampCellProps): JSX.Element => (
  <button type="button" onClick={onOpen} title={stamp ? `${stampAuthor(stamp.updated_by)} · ${formatDateTime(stamp.updated_at)}` : 'Sin posición propia'} className="-mx-2 rounded-md px-2 py-1 text-left text-xs transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50">
    {stamp ? (
      <>
        <span className="flex items-center gap-1 font-medium">
          {stamp.locked && <Lock size={11} aria-label="Fija" className="text-brand" />}
          {stampPagesSummary(stamp)}
        </span>
        <span className="text-muted-foreground tabular-nums">{stampPositionSummary(stamp)}</span>
      </>
    ) : style === 'firma' ? (
      <span className="text-muted-foreground">Por defecto</span>
    ) : (
      <span className="text-muted-foreground">—</span>
    )}
  </button>
);

// Sellos tab: which stamps have a position in each SGD document type, editable here and from the SGD
export const TenantStamps = (props: TenantStampsProps): JSX.Element => {
  const { tenant, onTenantChanged } = props;
  const s = useTenantStamps(props);

  if (s.outdated) return <OutdatedApiNotice message={OUTDATED} />;

  return (
    <section aria-label="Sellos" className="space-y-4">
      <p className="flex max-w-3xl items-start gap-3 rounded-lg border bg-surface p-3 text-xs text-muted-foreground">
        <Info size={15} className="mt-0.5 shrink-0 text-brand" />
        <span>Dónde va cada sello según el tipo de documento. Una posición fija manda sobre la que pida el SGD, que edita estas mismas posiciones. La firma rápida de las emisiones usa el sello Membrete, que siempre va en la franja superior de la primera hoja: a ese no se le aplican.</span>
      </p>
      <ApiErrorAlert error={s.error} />

      {s.emptyCatalog ? (
        <p className="rounded-lg border border-warning/20 bg-warning/10 p-4 text-sm text-warning">El SGD aún no envió sus tipos de documento: sincroniza desde el SGD (Configuración → Firma Digital → Sincronizar).</p>
      ) : (
        <Table>
          <THead>
            <tr>
              <Th>Tipo de documento</Th>
              {STAMP_STYLES.map((style) => (
                <Th key={style}>{STAMP_STYLE_LABELS[style]}</Th>
              ))}
              <Th className="text-right">Acciones</Th>
            </tr>
          </THead>
          <tbody>
            {s.loading ? (
              <EmptyRow colSpan={COLUMNS}>
                <Loader2 size={18} className="mx-auto animate-spin text-brand" />
              </EmptyRow>
            ) : s.rows.length === 0 ? (
              <EmptyRow colSpan={COLUMNS}>No hay tipos de documento activos.</EmptyRow>
            ) : (
              s.rows.map((row) => (
                <Tr key={row.code}>
                  <Td>
                    <p className="font-medium">{row.typeName || row.code}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {row.code}
                      {!row.typeName && ' · ya no está en el catálogo'}
                    </p>
                  </Td>
                  {STAMP_STYLES.map((style) => (
                    <Td key={style}>
                      <StampCell stamp={row.stamps[style]} style={style} onOpen={(): void => s.open(row, style)} />
                    </Td>
                  ))}
                  <Td className="text-right whitespace-nowrap">
                    <Button variant="outline" size="sm" className="gap-1.5" onClick={(): void => s.open(row, 'firma')}>
                      <Pencil size={13} /> Personalizar
                    </Button>
                  </Td>
                </Tr>
              ))
            )}
          </tbody>
        </Table>
      )}

      {s.dialog && <StampDialog key={s.dialog.row.code} tenant={tenant} row={s.dialog.row} initialStyle={s.dialog.style} logos={s.logos} onChanged={s.reload} onTenantChanged={onTenantChanged} onClose={s.closeDialog} />}
    </section>
  );
};
