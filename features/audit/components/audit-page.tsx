'use client';

import { ChevronLeft, ChevronRight, Loader2, RefreshCcw } from 'lucide-react';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/form';
import { EmptyRow, Table, Th, THead } from '@/components/ui/table';
import { OutdatedApiNotice } from '@/features/systems/components/outdated-api-notice';
import { useAuditPage } from '../hooks/use-audit-page';
import { AUDIT_ACTIONS } from '../lib/audit-labels';
import type { AuditKindFilter, AuditStatusFilter } from '../types';
import { AuditRow } from './audit-row';

const OUTDATED = 'Esta versión de tramitedoc-api solo registra las firmas y no aplica los filtros. Actualiza y reinicia la API para ver también los cambios, las pruebas y los intentos rechazados.';

// /audit: signatures, changes, tests and rejected attempts
export const AuditPage = (): JSX.Element => {
  const { query, entries, total, outdated, tenants, text, setText, filters, setFilter, limit, offset, pageSizes, setLimit, hasPrevious, hasNext, previous, next } = useAuditPage();

  return (
    <div>
      <PageHeader
        title="Auditoría"
        description="Firmas, cambios de administradores y sistemas, pruebas e intentos rechazados: quién, qué, desde dónde y con qué resultado."
        actions={
          <Button variant="outline" size="sm" className="gap-1.5" onClick={query.reload} disabled={query.loading}>
            <RefreshCcw size={14} className={query.loading ? 'animate-spin' : undefined} /> Actualizar
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Input type="search" aria-label="Buscar en la auditoría" className="h-8 w-64 text-xs" placeholder="Buscar persona, DNI, nombre, hash, error…" value={text} onChange={(e): void => setText(e.target.value)} />
        <Select aria-label="Tipo de registro" className="h-8 w-auto text-xs" value={filters.kind} onChange={(e): void => setFilter({ kind: e.target.value as AuditKindFilter })}>
          <option value="all">Todo</option>
          <option value="signature">Solo firmas</option>
          <option value="event">Cambios, pruebas y rechazos</option>
        </Select>
        <Select aria-label="Entidad" className="h-8 w-auto text-xs" value={filters.tenant} onChange={(e): void => setFilter({ tenant: e.target.value })}>
          <option value="all">Todas las entidades</option>
          {tenants.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </Select>
        <Select aria-label="Acción" className="h-8 w-auto text-xs" value={filters.action} onChange={(e): void => setFilter({ action: e.target.value })}>
          <option value="">Todas las acciones</option>
          {Object.entries(AUDIT_ACTIONS).map(([action, label]) => (
            <option key={action} value={action}>
              {label}
            </option>
          ))}
        </Select>
        <Select aria-label="Resultado" className="h-8 w-auto text-xs" value={filters.status} onChange={(e): void => setFilter({ status: e.target.value as AuditStatusFilter })}>
          <option value="all">Todos los resultados</option>
          <option value="ok">Solo exitosos</option>
          <option value="error">Solo errores</option>
        </Select>
      </div>

      <ApiErrorAlert error={query.error} className="mb-4" />
      {outdated && <OutdatedApiNotice message={OUTDATED} className="mb-4" />}

      <Table>
        <THead>
          <tr>
            <Th>Fecha</Th>
            <Th>Quién</Th>
            <Th>Acción</Th>
            <Th>Sobre</Th>
            <Th>Entidad / SGD</Th>
            <Th>IP</Th>
            <Th>Resultado</Th>
          </tr>
        </THead>
        <tbody>
          {query.loading && !query.data ? (
            <EmptyRow colSpan={7}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : entries.length === 0 ? (
            <EmptyRow colSpan={7}>Sin registros con estos filtros.</EmptyRow>
          ) : (
            entries.map((e) => <AuditRow key={e.id} entry={e} />)
          )}
        </tbody>
      </Table>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Registros {entries.length ? offset + 1 : 0}–{offset + entries.length}
          {total !== undefined && ` de ${total}`}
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
