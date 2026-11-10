import { useState } from "react";
import { Ban, Globe, Loader2, Pencil, Plus, RefreshCcw } from "lucide-react";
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

export function SystemsPage() {
  const api = useApi();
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
            keys.map((k) => (
              <Tr key={k.id}>
                <Td>
                  <p className="font-semibold">{k.name}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">{k.id}</p>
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
                <Td>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-8" title="Dominios permitidos" onClick={() => setDomainsOf(k)}>
                      <Globe size={14} />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-8" title="Editar" disabled={!k.is_active} onClick={() => setEditing(k)}>
                      <Pencil size={14} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive"
                      title="Revocar"
                      disabled={!k.is_active}
                      onClick={() => setRevoking(k)}
                    >
                      <Ban size={14} />
                    </Button>
                  </div>
                </Td>
              </Tr>
            ))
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
