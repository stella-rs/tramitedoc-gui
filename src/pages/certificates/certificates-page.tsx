import { useState } from "react";
import { Loader2, Pencil, Plus, RefreshCcw, Trash2 } from "lucide-react";
import type { ServerCertificate } from "@/api";
import { useApi } from "@/api/api-context";
import { ApiErrorAlert } from "@/components/api-error-alert";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyRow, Table, Td, Th, THead, Tr } from "@/components/ui/table";
import { useApiQuery } from "@/hooks/use-api-query";
import { formatDateTime } from "@/lib/format";
import { CertificateEditDialog } from "./certificate-edit-dialog";
import { CertificateUploadDialog } from "./certificate-upload-dialog";
import { daysLeft } from "./subjects";

function Validity({ c }: { c: ServerCertificate }) {
  const days = daysLeft(c.not_after);
  if (!c.is_active) return <Badge variant="outline">Desactivado</Badge>;
  if (days < 0) return <Badge variant="destructive">Vencido</Badge>;
  if (days <= 30) return <Badge variant="warning">Vence en {days} d</Badge>;
  return <Badge variant="success">Vigente</Badge>;
}

export function CertificatesPage() {
  const api = useApi();
  const query = useApiQuery(() => api.certificates.list(), []);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState<ServerCertificate | null>(null);
  const [removing, setRemoving] = useState<ServerCertificate | null>(null);
  const certs = query.data?.certificates ?? [];

  return (
    <div>
      <PageHeader
        title="Certificados"
        description="Certificados guardados cifrados en la API. Los usan los usuarios de Zitadel dueños (mismo DNI) con segundo factor reciente."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={query.reload} disabled={query.loading}>
              <RefreshCcw size={14} className={query.loading ? "animate-spin" : undefined} /> Actualizar
            </Button>
            <Button size="sm" className="gap-1.5" onClick={() => setUploading(true)}>
              <Plus size={14} /> Subir certificado
            </Button>
          </>
        }
      />
      <ApiErrorAlert error={query.error} className="mb-4" />

      <Table>
        <THead>
          <tr>
            <Th>Certificado</Th>
            <Th>DNI</Th>
            <Th>Estado</Th>
            <Th>Vence</Th>
            <Th>Autorizados</Th>
            <Th>Último uso</Th>
            <Th className="text-right">Acciones</Th>
          </tr>
        </THead>
        <tbody>
          {query.loading && !query.data ? (
            <EmptyRow colSpan={7}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : certs.length === 0 ? (
            <EmptyRow colSpan={7}>Aún no hay certificados en el servidor.</EmptyRow>
          ) : (
            certs.map((c) => (
              <Tr key={c.id}>
                <Td>
                  <p className="font-semibold">{c.name}</p>
                  <p className="max-w-80 truncate text-[11px] text-muted-foreground" title={`${c.subject}\nEmisor: ${c.issuer}\nSerie: ${c.serial}`}>
                    {c.subject}
                  </p>
                </Td>
                <Td className="font-mono text-xs">{c.dni || "—"}</Td>
                <Td>
                  <Validity c={c} />
                </Td>
                <Td className="whitespace-nowrap text-xs">{formatDateTime(c.not_after)}</Td>
                <Td className="whitespace-nowrap text-xs" title={c.allowed_subjects.join("\n")}>
                  {c.allowed_subjects.length ? `${c.allowed_subjects.length} usuario(s)` : "Solo el dueño"}
                </Td>
                <Td className="whitespace-nowrap text-xs">{formatDateTime(c.last_used_at)}</Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-8" title="Editar" onClick={() => setEditing(c)}>
                      <Pencil size={14} />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-8 text-destructive" title="Eliminar" onClick={() => setRemoving(c)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>
      {query.data && <p className="mt-2 text-xs text-muted-foreground">{query.data.total} certificado(s).</p>}

      <CertificateUploadDialog open={uploading} onOpenChange={setUploading} onUploaded={query.reload} />
      <CertificateEditDialog certificate={editing} onClose={() => setEditing(null)} onSaved={query.reload} />
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title="Eliminar certificado"
        destructive
        confirmLabel="Eliminar"
        description={
          <p>
            «{removing?.name}» se borra del servidor y nadie podrá firmar con él. Para volver a usarlo hay que subir el .pfx de nuevo.
          </p>
        }
        onConfirm={async () => {
          if (removing) await api.certificates.remove(removing.id);
          query.reload();
        }}
      />
    </div>
  );
}
