'use client';

import { ChevronLeft, ChevronRight, Loader2, RefreshCcw } from 'lucide-react';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/form';
import { EmptyRow, Table, Th, THead } from '@/components/ui/table';
import { useAuditPage } from '../hooks/use-audit-page';
import type { AuditStatusFilter } from '../types';
import { AuditRow } from './audit-row';

// /audit: every signature made with the API
export const AuditPage = (): JSX.Element => {
  const { query, ownerOf, entries, rows, actions, filters, setFilter, limit, offset, pageSizes, setLimit, hasPrevious, hasNext, previous, next } = useAuditPage();

  return (
    <div>
      <PageHeader
        title="Auditoría"
        description="Registro de cada firma hecha con la API: entidad (su SGD), dominio del certificado, hash del PDF y resultado."
        actions={
          <Button variant="outline" size="sm" className="gap-1.5" onClick={query.reload} disabled={query.loading}>
            <RefreshCcw size={14} className={query.loading ? 'animate-spin' : undefined} /> Actualizar
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Input className="h-8 w-64 text-xs" placeholder="Buscar SGD, firmante, DNI, hash, error…" value={filters.text} onChange={(e): void => setFilter({ text: e.target.value })} />
        <Select className="h-8 w-auto text-xs" value={filters.status} onChange={(e): void => setFilter({ status: e.target.value as AuditStatusFilter })}>
          <option value="all">Todos los resultados</option>
          <option value="ok">Solo exitosos</option>
          <option value="error">Solo errores</option>
        </Select>
        <Select className="h-8 w-auto text-xs" value={filters.action} onChange={(e): void => setFilter({ action: e.target.value })}>
          <option value="">Todas las acciones</option>
          {actions.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </Select>
        <span className="text-[11px] text-muted-foreground">Los filtros se aplican a la página cargada.</span>
      </div>

      <ApiErrorAlert error={query.error} className="mb-4" />

      <Table>
        <THead>
          <tr>
            <Th>Fecha</Th>
            <Th>Entidad / SGD</Th>
            <Th>Firmante</Th>
            <Th>Acción</Th>
            <Th>Dominio PFX</Th>
            <Th>Págs.</Th>
            <Th>Hash PDF</Th>
            <Th>Resultado</Th>
          </tr>
        </THead>
        <tbody>
          {query.loading && !query.data ? (
            <EmptyRow colSpan={8}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : rows.length === 0 ? (
            <EmptyRow colSpan={8}>{entries.length ? 'Ningún registro coincide con los filtros.' : 'Sin registros.'}</EmptyRow>
          ) : (
            rows.map((e) => <AuditRow key={e.id} entry={e} owner={ownerOf(e)} />)
          )}
        </tbody>
      </Table>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Registros {entries.length ? offset + 1 : 0}–{offset + entries.length}
          {rows.length !== entries.length && ` · ${rows.length} visibles`}
        </span>
        <div className="flex items-center gap-2">
          <Select className="h-8 w-auto text-xs" value={limit} onChange={(e): void => setLimit(Number(e.target.value))}>
            {pageSizes.map((n) => (
              <option key={n} value={n}>
                {n} por página
              </option>
            ))}
          </Select>
          <Button variant="outline" size="icon" className="size-8" disabled={!hasPrevious || query.loading} onClick={previous} title="Anterior">
            <ChevronLeft size={14} />
          </Button>
          <Button variant="outline" size="icon" className="size-8" disabled={!hasNext || query.loading} onClick={next} title="Siguiente">
            <ChevronRight size={14} />
          </Button>
        </div>
      </div>
    </div>
  );
};
