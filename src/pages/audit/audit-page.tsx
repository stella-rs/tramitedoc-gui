import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, RefreshCcw } from "lucide-react";
import { useApi } from "@/api/api-context";
import { ApiErrorAlert } from "@/components/api-error-alert";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { EmptyRow, Table, Td, Th, THead, Tr } from "@/components/ui/table";
import { useApiQuery } from "@/hooks/use-api-query";
import { formatDateTime } from "@/lib/format";
import { EMPTY_FILTERS, distinctActions, filterAudit, type AuditFilters, type AuditStatusFilter } from "./audit-filters";

const PAGE_SIZES = [25, 50, 100, 200];

export function AuditPage() {
  const api = useApi();
  const [limit, setLimit] = useState(50);
  const [offset, setOffset] = useState(0);
  const [filters, setFilters] = useState<AuditFilters>(EMPTY_FILTERS);
  const query = useApiQuery(() => api.audit.list(limit, offset), [limit, offset]);

  const entries = query.data?.audit ?? [];
  const actions = useMemo(() => distinctActions(entries), [entries]);
  const rows = useMemo(() => filterAudit(entries, filters), [entries, filters]);
  const hasNext = entries.length === limit;
  const setFilter = (patch: Partial<AuditFilters>) => setFilters((f) => ({ ...f, ...patch }));

  return (
    <div>
      <PageHeader
        title="Auditoría"
        description="Registro de cada firma hecha con la API: sistema, dominio del certificado, hash del PDF y resultado."
        actions={
          <Button variant="outline" size="sm" className="gap-1.5" onClick={query.reload} disabled={query.loading}>
            <RefreshCcw size={14} className={query.loading ? "animate-spin" : undefined} /> Actualizar
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Input
          className="h-8 w-64 text-xs"
          placeholder="Buscar sistema, firmante, DNI, hash, error…"
          value={filters.text}
          onChange={(e) => setFilter({ text: e.target.value })}
        />
        <Select className="h-8 w-auto text-xs" value={filters.status} onChange={(e) => setFilter({ status: e.target.value as AuditStatusFilter })}>
          <option value="all">Todos los resultados</option>
          <option value="ok">Solo exitosos</option>
          <option value="error">Solo errores</option>
        </Select>
        <Select className="h-8 w-auto text-xs" value={filters.action} onChange={(e) => setFilter({ action: e.target.value })}>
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
            <Th>Sistema</Th>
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
            <EmptyRow colSpan={8}>{entries.length ? "Ningún registro coincide con los filtros." : "Sin registros."}</EmptyRow>
          ) : (
            rows.map((e) => (
              <Tr key={e.id}>
                <Td className="whitespace-nowrap text-xs">{formatDateTime(e.ts)}</Td>
                <Td className="text-sm">{e.key_name ?? <span className="text-muted-foreground">—</span>}</Td>
                <Td className="text-xs">
                  {e.signer ? (
                    <div title={e.signer.email}>
                      <p className="font-medium">{e.signer.name || e.signer.sub}</p>
                      <p className="text-[11px] text-muted-foreground">
                        DNI {e.signer.dni || "—"}
                        {e.signer.mfa && " · 2FA"}
                      </p>
                    </div>
                  ) : (
                    <span className="text-muted-foreground" title={e.cert_subject}>
                      —
                    </span>
                  )}
                </Td>
                <Td className="font-mono text-xs">{e.action}</Td>
                <Td className="text-xs">{e.pfx_domain ?? "—"}</Td>
                <Td className="text-xs">{e.pages_stamped ?? "—"}</Td>
                <Td className="font-mono text-[11px]" title={e.pdf_hash ?? undefined}>
                  {e.pdf_hash ? `${e.pdf_hash.slice(0, 12)}…` : "—"}
                </Td>
                <Td>
                  {e.success ? (
                    <Badge variant="success">OK</Badge>
                  ) : (
                    <div className="space-y-0.5">
                      <Badge variant="destructive">Error</Badge>
                      {e.error && <p className="max-w-72 text-[11px] text-destructive">{e.error}</p>}
                    </div>
                  )}
                </Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Registros {entries.length ? offset + 1 : 0}–{offset + entries.length}
          {rows.length !== entries.length && ` · ${rows.length} visibles`}
        </span>
        <div className="flex items-center gap-2">
          <Select
            className="h-8 w-auto text-xs"
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setOffset(0);
            }}
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n} por página
              </option>
            ))}
          </Select>
          <Button variant="outline" size="icon" className="size-8" disabled={offset === 0 || query.loading} onClick={() => setOffset(Math.max(0, offset - limit))} title="Anterior">
            <ChevronLeft size={14} />
          </Button>
          <Button variant="outline" size="icon" className="size-8" disabled={!hasNext || query.loading} onClick={() => setOffset(offset + limit)} title="Siguiente">
            <ChevronRight size={14} />
          </Button>
        </div>
      </div>
    </div>
  );
}
