import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { useNavigate } from "react-router";
import { Ban, ChevronRight, Globe, Loader2, Pencil, Plus, RefreshCcw } from "lucide-react";
import type { ApiKey } from "@/api";
import { useApi } from "@/api/api-context";
import { ApiErrorAlert } from "@/components/api-error-alert";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyRow, Table, Td, Th, THead, Tr } from "@/components/ui/table";
import { useApiQuery } from "@/hooks/use-api-query";
import { formatDateTime } from "@/lib/format";
import { KeyCreateDialog } from "./key-create-dialog";
import { KeyDomainsDialog } from "./key-domains-dialog";
import { KeyEditDialog } from "./key-edit-dialog";
import { KeyStatusBadge } from "./key-status";
import { OUTDATED_API_MESSAGE, systemPath } from "./slug";


/** Runs a row action without also opening the row. */
const stop = (action: () => void) => (e: MouseEvent) => {
  e.stopPropagation();
  action();
};

export function SystemsPage() {
  const api = useApi();
  const navigate = useNavigate();
  const query = useApiQuery(() => api.keys.list(), []);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ApiKey | null>(null);
  const [domainsOf, setDomainsOf] = useState<ApiKey | null>(null);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);

  const keys = [...(query.data?.keys ?? [])].sort(
    (a, b) => Number(b.is_active) - Number(a.is_active) || a.name.localeCompare(b.name)
  );

  return (
    <div>
      <PageHeader
        title="Sistemas"
        description="Cada sistema que firma con la API tiene su credencial (API key), como en el agente automatizado de Firma Perú."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={query.reload} disabled={query.loading}>
              <RefreshCcw size={14} className={query.loading ? "animate-spin" : undefined} /> Actualizar
            </Button>
            <Button size="sm" className="gap-1.5" onClick={() => setCreating(true)}>
              <Plus size={14} /> Nuevo sistema
            </Button>
          </>
        }
      />
      <ApiErrorAlert error={query.error} className="mb-4" />
      {keys.some((k) => !systemPath(k)) && (
        <p role="alert" className="mb-4 rounded-lg border border-warning/20 bg-warning/10 p-3 text-sm text-warning">
          {OUTDATED_API_MESSAGE}
        </p>
      )}

      <Table>
        <THead>
          <tr>
            <Th>Sistema</Th>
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
          {query.loading && !query.data ? (
            <EmptyRow colSpan={8}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : keys.length === 0 ? (
            <EmptyRow colSpan={8}>Aún no hay sistemas registrados.</EmptyRow>
          ) : (
            keys.map((k) => {
              const path = systemPath(k);
              return (
              <Tr
                key={k.id}
                tabIndex={path ? 0 : undefined}
                aria-label={path ? `Abrir ${k.name}` : undefined}
                className={path ? "group cursor-pointer focus-visible:bg-surface focus-visible:outline-none" : undefined}
                onClick={path ? () => navigate(path) : undefined}
                onKeyDown={(e: KeyboardEvent<HTMLTableRowElement>) => {
                  if (!path || e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
                  e.preventDefault();
                  navigate(path);
                }}
              >
                <Td>
                  <p className="flex items-center gap-1 font-semibold">
                    {k.name}
                    <ChevronRight size={14} aria-hidden="true" className="text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                  </p>
                  <p className="font-mono text-[11px] text-muted-foreground" title={`ID: ${k.id}`}>
                    {k.slug || "sin slug"}
                  </p>
                </Td>
                <Td>
                  <KeyStatusBadge apiKey={k} />
                </Td>
                <Td>
                  <Badge variant={k.check_domains ? "secondary" : "outline"}>{k.check_domains ? "Valida" : "No valida"}</Badge>
                </Td>
                <Td>
                  <Badge variant={k.require_signer ? "default" : "outline"}>{k.require_signer ? "Zitadel" : "Opcional"}</Badge>
                </Td>
                <Td className="whitespace-nowrap text-xs">{formatDateTime(k.created_at)}</Td>
                <Td className="whitespace-nowrap text-xs">{formatDateTime(k.last_used_at)}</Td>
                <Td className="whitespace-nowrap text-xs">{k.expires_at ? formatDateTime(k.expires_at) : "No vence"}</Td>
                <Td onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-8" title="Dominios permitidos" onClick={stop(() => setDomainsOf(k))}>
                      <Globe size={14} />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-8" title="Editar" disabled={!k.is_active} onClick={stop(() => setEditing(k))}>
                      <Pencil size={14} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive"
                      title="Revocar"
                      disabled={!k.is_active}
                      onClick={stop(() => setRevoking(k))}
                    >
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
      {query.data && <p className="mt-2 text-xs text-muted-foreground">{query.data.total} sistema(s).</p>}

      <KeyCreateDialog open={creating} onOpenChange={setCreating} onCreated={query.reload} />
      <KeyEditDialog apiKey={editing} onClose={() => setEditing(null)} onSaved={query.reload} />
      <KeyDomainsDialog apiKey={domainsOf} onClose={() => setDomainsOf(null)} />
      <ConfirmDialog
        open={!!revoking}
        onOpenChange={(o) => !o && setRevoking(null)}
        title="Revocar API key"
        destructive
        confirmLabel="Revocar"
        description={
          <p>
            «{revoking?.name}» dejará de poder firmar de inmediato. <strong>No se puede deshacer</strong>: para volver a
            habilitarlo hay que crear una key nueva.
          </p>
        }
        onConfirm={async () => {
          if (revoking) await api.keys.revoke(revoking.id);
          query.reload();
        }}
      />
    </div>
  );
}
