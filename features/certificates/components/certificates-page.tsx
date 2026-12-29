'use client';

import { Loader2, Pencil, Plus, RefreshCcw, Trash2 } from 'lucide-react';
import { useState, type JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input, Select } from '@/components/ui/form';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { formatDateTime } from '@/lib/format';
import { ownerHint } from '../lib/certificate-filters';
import { useCertificatesPage } from '../hooks/use-certificates-page';
import { useDeleteCertificate } from '../hooks/use-delete-certificate';
import type { CertificateStatusFilter, CertificateUseFilter, ServerCertificate } from '../types';
import { CertificateEditDialog } from './certificate-edit-dialog';
import { CertificatesHelp } from './certificates-help';
import { CertificateUploadDialog } from './certificate-upload-dialog';
import { CertificateHolder } from './certificate-holder';
import { CertificateValidity } from './certificate-validity';

// /certificate: certificates stored encrypted in the API
export const CertificatesPage = (): JSX.Element => {
  const { query, rows, counts, filters, setFilter, tenantName, tenants } = useCertificatesPage();
  const { remove } = useDeleteCertificate();
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState<ServerCertificate | null>(null);
  const [removing, setRemoving] = useState<ServerCertificate | null>(null);
  const total = query.data?.total ?? 0;

  return (
    <div>
      <PageHeader
        title="Certificados"
        description="Certificados guardados cifrados en la API. Los usan los usuarios de Zitadel dueños (mismo DNI) con segundo factor reciente; ordenados por vencimiento."
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={query.reload} disabled={query.loading}>
              <RefreshCcw size={14} className={query.loading ? 'animate-spin' : undefined} /> Actualizar
            </Button>
            <Button size="sm" className="gap-1.5" onClick={(): void => setUploading(true)}>
              <Plus size={14} /> Subir certificados
            </Button>
          </>
        }
      />
      <ApiErrorAlert error={query.error} className="mb-4" />
      <CertificatesHelp />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Input className="h-8 w-64 text-xs" placeholder="Buscar nombre, titular o DNI…" value={filters.search} onChange={(e): void => setFilter({ search: e.target.value })} />
        <Select className="h-8 w-auto text-xs" value={filters.status} onChange={(e): void => setFilter({ status: e.target.value as CertificateStatusFilter })}>
          <option value="all">Todos los estados</option>
          <option value="valid">Vigentes ({counts.valid})</option>
          <option value="expiring">Por vencer, ≤ 30 días ({counts.expiring})</option>
          <option value="expired">Vencidos ({counts.expired})</option>
          <option value="inactive">Desactivados ({counts.inactive})</option>
        </Select>
        <Select className="h-8 w-auto text-xs" aria-label="Uso" value={filters.use} onChange={(e): void => setFilter({ use: e.target.value as CertificateUseFilter })}>
          <option value="all">Todos los usos</option>
          <option value="real">Para documentos reales</option>
          <option value="test">Solo de prueba</option>
        </Select>
        {tenants.length > 0 && (
          <Select className="h-8 w-auto text-xs" aria-label="Entidad" value={filters.tenant} onChange={(e): void => setFilter({ tenant: e.target.value })}>
            <option value="all">Todas las entidades</option>
            <option value="none">Sin entidad (Zitadel global)</option>
            {tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        )}
      </div>

      <Table>
        <THead>
          <tr>
            <Th>Certificado</Th>
            <Th>Titular</Th>
            <Th>Entidad</Th>
            <Th>Estado</Th>
            <Th>Vence</Th>
            <Th>Quién lo usa</Th>
            <Th>Último uso</Th>
            <Th className="text-right">Acciones</Th>
          </tr>
        </THead>
        <tbody>
          {query.loading && !query.data ? (
            <EmptyRow colSpan={8}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : rows.length === 0 ? (
            <EmptyRow colSpan={8}>{total ? 'Ningún certificado coincide con la búsqueda o el filtro.' : 'Aún no hay certificados en el servidor.'}</EmptyRow>
          ) : (
            rows.map((c) => (
              <Tr key={c.id}>
                <Td>
                  <p className="flex items-center gap-1.5 font-semibold">
                    {c.name}
                    {c.is_test && (
                      <Badge variant="warning" title="Solo para pruebas de firma de su entidad; nunca firma documentos reales">
                        Prueba
                      </Badge>
                    )}
                  </p>
                  <p className="max-w-80 truncate text-[11px] text-muted-foreground" title={`${c.subject}\nEmisor: ${c.issuer}\nSerie: ${c.serial}`}>
                    {c.subject}
                  </p>
                </Td>
                <Td>
                  <CertificateHolder certificate={c} />
                </Td>
                <Td className="text-xs">{tenantName(c) || <span className="text-muted-foreground">Zitadel global</span>}</Td>
                <Td>
                  <CertificateValidity certificate={c} />
                </Td>
                <Td className="text-xs whitespace-nowrap">{formatDateTime(c.not_after)}</Td>
                <Td className="max-w-56 text-xs" title={c.allowed_subjects.length ? `Sujetos permitidos:\n${c.allowed_subjects.join('\n')}` : undefined}>
                  {ownerHint(c)}
                </Td>
                <Td className="text-xs whitespace-nowrap">{formatDateTime(c.last_used_at)}</Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-8" title="Editar" onClick={(): void => setEditing(c)}>
                      <Pencil size={14} />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-8 text-destructive" title="Eliminar" onClick={(): void => setRemoving(c)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>
      {query.data && <p className="mt-2 text-xs text-muted-foreground">{rows.length === total ? `${total} certificado(s).` : `${rows.length} de ${total} certificado(s).`}</p>}

      <CertificateUploadDialog open={uploading} onOpenChange={setUploading} onUploaded={query.reload} />
      <CertificateEditDialog certificate={editing} onClose={(): void => setEditing(null)} onSaved={query.reload} />
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o): void => (o ? undefined : setRemoving(null))}
        title="Eliminar certificado"
        destructive
        confirmLabel="Eliminar"
        description={<p>«{removing?.name}» se borra del servidor y nadie podrá firmar con él. Para volver a usarlo hay que subir el .pfx de nuevo.</p>}
        onConfirm={async (): Promise<string | null> => {
          const failure = removing ? await remove(removing.id) : null;
          if (!failure) query.reload();
          return failure;
        }}
      />
    </div>
  );
};
