'use client';

import { FileKey, Loader2, Upload } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { FileDropZone } from '@/components/ui/file-drop-zone';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox, Field, Input } from '@/components/ui/form';
import { TenantSelect } from '@/features/tenants/components/tenant-select';
import { useUploadCertificate } from '../hooks/use-upload-certificate';
import type { CertificateUploadDialogProps } from '../types';
import { CertificateKeyFields } from './certificate-key-fields';
import { TestCertificateToggle } from './test-certificate-toggle';
import { UploadRowItem } from './upload-row-item';

// Uploads one or many .pfx files: the API validates each (validity, trust, revocation) and stores it encrypted
export const CertificateUploadDialog = ({ open, onOpenChange, onUploaded, defaults }: CertificateUploadDialogProps): JSX.Element => {
  const upload = useUploadCertificate(defaults);
  const { rows, summary, busy, shared } = upload;
  const toSend = summary.pending + summary.failed;

  // Closing forgets every row, password and file
  const close = (): void => {
    if (summary.uploaded) onUploaded();
    upload.reset();
    onOpenChange(false);
  };

  const send = async (run: () => Promise<number>): Promise<void> => {
    if ((await run()) > 0) onUploaded();
  };

  return (
    <Dialog open={open} onOpenChange={(o): void => (o ? onOpenChange(true) : busy ? undefined : close())}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Subir certificados</DialogTitle>
          <DialogDescription>Elija uno o varios .pfx / .p12. Se guardan cifrados en la API; cada uno lo usa el usuario de Zitadel con el mismo DNI (o los autorizados).</DialogDescription>
        </DialogHeader>

        <FileDropZone extensions={['pfx', 'p12']} multiple label="Suelta los certificados .pfx / .p12" disabled={busy} onFiles={upload.add} onReject={upload.setNotice} className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-input p-5 text-center">
          <FileKey size={20} className="text-muted-foreground" />
          <Button type="button" variant="outline" size="sm" onClick={(): void => void upload.pick()} disabled={busy}>
            Elegir archivos…
          </Button>
          <p className="text-[11px] text-muted-foreground">o arrástrelos aquí</p>
        </FileDropZone>
        {upload.notice && <p className="text-xs text-warning">{upload.notice}</p>}

        {rows.length > 0 && (
          <>
            <div className="space-y-2">
              <Checkbox label="Misma contraseña para todos" description="Cada fila puede escribir la suya si es distinta." checked={shared.enabled} disabled={busy} onChange={(e): void => upload.setShared({ enabled: e.target.checked })} />
              {shared.enabled && <Input type="password" autoComplete="off" aria-label="Contraseña común" placeholder="Contraseña común de los .pfx" value={shared.value} disabled={busy} onChange={(e): void => upload.setShared({ value: e.target.value })} />}
            </div>
            <ul className="space-y-2">
              {rows.map((row) => (
                <UploadRowItem key={row.id} row={row} shared={shared} disabled={busy} onChange={upload.updateRow} onRemove={upload.removeRow} onRetry={(id): void => void send(() => upload.retryRow(id))} />
              ))}
            </ul>
            <CertificateKeyFields id="cert-key" value={upload.newKey} onChange={upload.setNewKey} error={upload.keyError} disabled={busy} hint="Mínimo 8 caracteres, la misma para todos los de esta subida. Se pide en cada firma y no se puede recuperar, solo cambiar: dásela a quien vaya a firmar." />
            <Field label="Entidad" htmlFor="cert-tenant" hint="Solo los usuarios del Zitadel de esta entidad podrán usarlos. Se aplica a todos los de esta subida.">
              <TenantSelect id="cert-tenant" value={upload.tenantId} disabled={busy} onChange={upload.setTenantId} />
            </Field>
            <TestCertificateToggle id="cert-test" tenantId={upload.tenantId} checked={upload.isTest} disabled={busy} onChange={upload.setIsTest} />
            <Field label="Otros usuarios autorizados (opcional)" htmlFor="cert-subjects" hint="ID de usuario de Zitadel (sub), uno por línea. Se aplica a todos los certificados de esta subida; luego se puede cambiar en cada uno.">
              <textarea id="cert-subjects" rows={2} placeholder={'312345678901234567\n312345678901234568'} value={upload.subjects} disabled={busy} onChange={(e): void => upload.setSubjects(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </Field>
            <p className="text-xs text-muted-foreground">
              {summary.total} archivo(s): {summary.uploaded} subido(s), {summary.failed} con error, {summary.pending + summary.uploading} pendiente(s).
            </p>
          </>
        )}

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={close} disabled={busy}>
            {summary.uploaded ? 'Cerrar' : 'Cancelar'}
          </Button>
          <Button type="button" disabled={busy || toSend === 0} className="gap-2" onClick={(): void => void send(upload.uploadAll)}>
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {summary.failed && !summary.pending ? `Reintentar ${summary.failed} fallido(s)` : `Subir ${toSend || ''}`.trim()}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
