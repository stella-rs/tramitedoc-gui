import { useMemo, useState } from "react";
import { Loader2, Pencil, Plus, RefreshCcw, Trash2 } from "lucide-react";
import type { SigningProfile } from "@/api";
import { useApi } from "@/api/api-context";
import { ApiErrorAlert } from "@/components/api-error-alert";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Select } from "@/components/ui/form";
import { EmptyRow, Table, Td, Th, THead, Tr } from "@/components/ui/table";
import { useApiQuery } from "@/hooks/use-api-query";
import { formatDateTime } from "@/lib/format";
import { ProfileEditorDialog, type EditorTarget } from "./profile-editor-dialog";

const PAGES_LABEL = { first: "Primera", last: "Última", all: "Todas", list: "Lista" } as const;

function pagesSummary(p: SigningProfile) {
  return p.page_mode === "list" ? `Lista: ${p.pages.join(", ")}` : PAGES_LABEL[p.page_mode];
}

function positionSummary(p: SigningProfile) {
  return p.stamp_x === 0 && p.stamp_y === 0 ? "Por defecto" : `${p.stamp_x.toFixed(3)}, ${p.stamp_y.toFixed(3)}`;
}

export function ProfilesPage() {
  const api = useApi();
  // "" = todos, "global" = solo globales, uuid = de un sistema.
  const [scope, setScope] = useState("");
  const keys = useApiQuery(() => api.keys.list(), []);
  const profiles = useApiQuery(() => api.profiles.list(scope || undefined), [scope]);
  const [editor, setEditor] = useState<EditorTarget>(null);
  const [deleting, setDeleting] = useState<SigningProfile | null>(null);

  const keyList = keys.data?.keys ?? [];
  const keyName = useMemo(() => new Map(keyList.map((k) => [k.id, k.name])), [keyList]);
  const rows = profiles.data?.profiles ?? [];

  return (
    <div>
      <PageHeader
        title="Perfiles de firma"
        description="Parámetros de firma reutilizables (nivel, TSA, motivo, páginas, posición del sello), globales o por sistema: el equivalente al param del agente automatizado de Firma Perú."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={profiles.reload} disabled={profiles.loading}>
              <RefreshCcw size={14} className={profiles.loading ? "animate-spin" : undefined} /> Actualizar
            </Button>
            <Button size="sm" className="gap-1.5" onClick={() => setEditor({ keyId: scope && scope !== "global" ? scope : null })}>
              <Plus size={14} /> Nuevo perfil
            </Button>
          </>
        }
      />

      <div className="mb-4 flex items-center gap-2">
        <label htmlFor="profile-scope" className="text-xs font-semibold text-muted-foreground">
          Mostrar
        </label>
        <Select id="profile-scope" className="h-8 w-auto min-w-48 text-xs" value={scope} onChange={(e) => setScope(e.target.value)}>
          <option value="">Todos los perfiles</option>
          <option value="global">Solo globales</option>
          {keyList.map((k) => (
            <option key={k.id} value={k.id}>
              {k.name}
            </option>
          ))}
        </Select>
      </div>

      <ApiErrorAlert error={profiles.error ?? keys.error} className="mb-4" />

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
          {profiles.loading && !profiles.data ? (
            <EmptyRow colSpan={8}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : rows.length === 0 ? (
            <EmptyRow colSpan={8}>No hay perfiles para este filtro.</EmptyRow>
          ) : (
            rows.map((p) => (
              <Tr key={p.id}>
                <Td>
                  <p className="font-semibold">{p.name}</p>
                  {p.reason && <p className="text-[11px] text-muted-foreground truncate max-w-56">{p.reason}</p>}
                </Td>
                <Td>{p.key_id ? keyName.get(p.key_id) ?? <code className="text-[11px]">{p.key_id}</code> : <Badge variant="outline">Global</Badge>}</Td>
                <Td className="text-xs">{p.visto_bueno ? "V°B°" : "Firma"}</Td>
                <Td>
                  <Badge variant="secondary">{p.signature_level}</Badge>
                </Td>
                <Td className="text-xs">{pagesSummary(p)}</Td>
                <Td className="font-mono text-xs whitespace-nowrap">{positionSummary(p)}</Td>
                <Td className="whitespace-nowrap text-xs">{formatDateTime(p.updated_at)}</Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-8" title="Editar" onClick={() => setEditor({ profile: p })}>
                      <Pencil size={14} />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-8 text-destructive" title="Eliminar" onClick={() => setDeleting(p)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>
      {profiles.data && <p className="mt-2 text-xs text-muted-foreground">{profiles.data.total} perfil(es).</p>}

      <ProfileEditorDialog target={editor} keys={keyList} onClose={() => setEditor(null)} onSaved={profiles.reload} />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Eliminar perfil"
        destructive
        confirmLabel="Eliminar"
        description={<p>Los sistemas que firman con «{deleting?.name}» (profile_id) dejarán de poder usarlo.</p>}
        onConfirm={async () => {
          if (deleting) await api.profiles.remove(deleting.id);
          profiles.reload();
        }}
      />
    </div>
  );
}
