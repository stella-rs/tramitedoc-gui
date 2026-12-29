'use client';

import { BadgePlus, FlaskConical, Loader2, Pencil, Plus, RefreshCw, ShieldAlert, Undo2 } from 'lucide-react';
import { useState, type JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { formatDateTime } from '@/lib/format';
import { useRegenerateTestCertificate } from '../hooks/use-regenerate-test-certificate';
import { useTestCertificatesPanel } from '../hooks/use-test-certificates-panel';
import { isGenerated } from '../lib/test-candidates';
import type { ServerCertificate, TestCertificatesPanelProps } from '../types';
import { CertificateEditDialog } from './certificate-edit-dialog';
import { CertificateHolder } from './certificate-holder';
import { CertificateUploadDialog } from './certificate-upload-dialog';
import { CertificateValidity } from './certificate-validity';
import { GenerateTestCertificatesDialog } from './generate-test-certificates-dialog';
import { NewCertificateKeyDialog } from './new-certificate-key-dialog';

// Certificados de prueba tab of an entity: certificates flagged is_test, generate them for its SGD users, upload prefilled with the entity, mark/unmark
export const TestCertificatesPanel = ({ tenant, query, users }: TestCertificatesPanelProps): JSX.Element => {
  const p = useTestCertificatesPanel(query);
  const regen = useRegenerateTestCertificate(tenant.id, p.reload);
  const [editing, setEditing] = useState<ServerCertificate | null>(null);

  return (
    <section aria-label="Certificados de prueba" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex max-w-2xl items-start gap-3 rounded-lg border border-warning/20 bg-warning/10 p-3 text-xs text-warning">
          <ShieldAlert size={15} className="mt-0.5 shrink-0" />
          <p>
            Estos certificados son <strong>solo para pruebas</strong>: firman las plantillas de prueba de «{tenant.name}» desde esta consola y <strong>nunca firman documentos reales</strong>. Sin ninguno, las pruebas usan el certificado interno de la API.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={(): void => p.setUploading(true)}>
            <Plus size={14} /> Subir certificado de prueba
          </Button>
          <Button size="sm" className="gap-1.5" onClick={(): void => p.setGenerating(true)}>
            <BadgePlus size={14} /> Generar certificados
          </Button>
        </div>
      </div>
      <ApiErrorAlert error={p.error} />
      {regen.error && (
        <p role="alert" className="text-xs text-destructive">
          {regen.error}
        </p>
      )}

      <Table>
        <THead>
          <tr>
            <Th>Certificado</Th>
            <Th>Titular</Th>
            <Th>Estado</Th>
            <Th>Vence</Th>
            <Th>Último uso</Th>
            <Th className="text-right">Acciones</Th>
          </tr>
        </THead>
        <tbody>
          {p.loading ? (
            <EmptyRow colSpan={6}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : p.tests.length === 0 ? (
            <EmptyRow colSpan={6}>La entidad aún no tiene certificados de prueba. Genera uno para un usuario del SGD o sube un .pfx.</EmptyRow>
          ) : (
            p.tests.map((c) => (
              <Tr key={c.id}>
                <Td>
                  <p className="flex items-center gap-1.5 font-semibold">
                    {c.name} <Badge variant="warning">Prueba</Badge>
                  </p>
                  <p className="max-w-80 truncate text-[11px] text-muted-foreground" title={c.subject}>
                    {c.subject}
                  </p>
                </Td>
                <Td>
                  <CertificateHolder certificate={c} />
                </Td>
                <Td>
                  <CertificateValidity certificate={c} />
                </Td>
                <Td className="text-xs whitespace-nowrap">{formatDateTime(c.not_after)}</Td>
                <Td className="text-xs whitespace-nowrap">{formatDateTime(c.last_used_at)}</Td>
                <Td className="text-right whitespace-nowrap">
                  {isGenerated(c) && (
                    <Button variant="ghost" size="sm" className="gap-1.5" disabled={!!regen.busyId} onClick={(): void => regen.ask(c)}>
                      <RefreshCw size={13} className={regen.busyId === c.id ? 'animate-spin' : undefined} /> Regenerar
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" className="gap-1.5" onClick={(): void => setEditing(c)}>
                    <Pencil size={13} /> Editar
                  </Button>
                  <Button variant="ghost" size="sm" className="gap-1.5" onClick={(): void => p.askMark(c, false)}>
                    <Undo2 size={13} /> Quitar de pruebas
                  </Button>
                </Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>

      {p.others.length > 0 && (
        <details className="rounded-lg border bg-background p-3 text-xs">
          <summary className="cursor-pointer font-medium">Marcar como de prueba un certificado ya subido ({p.others.length})</summary>
          <ul className="mt-3 divide-y">
            {p.others.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="min-w-0">
                  <span className="block font-medium">{c.name}</span>
                  <span className="block max-w-96 truncate text-muted-foreground" title={c.subject}>
                    {c.subject} · vence {formatDateTime(c.not_after)}
                  </span>
                </span>
                <Button variant="outline" size="sm" className="gap-1.5" onClick={(): void => p.askMark(c, true)}>
                  <FlaskConical size={13} /> Usar solo para pruebas
                </Button>
              </li>
            ))}
          </ul>
        </details>
      )}

      <CertificateUploadDialog open={p.uploading} onOpenChange={p.setUploading} onUploaded={p.reload} defaults={{ tenantId: tenant.id, isTest: true }} />
      <NewCertificateKeyDialog open={!!regen.target} count={1} replacing={1} onConfirm={(key): void => void regen.confirm(key)} onCancel={regen.cancel} />
      <CertificateEditDialog certificate={editing} onClose={(): void => setEditing(null)} onSaved={p.reload} />
      <GenerateTestCertificatesDialog open={p.generating} onOpenChange={p.setGenerating} tenant={tenant} users={users} certificates={p.tests} onGenerated={p.reload} />
      <ConfirmDialog
        open={!!p.marking}
        onOpenChange={(o): void => (!o ? p.cancelMark() : undefined)}
        title={p.marking?.isTest ? 'Usar solo para pruebas' : 'Quitar de pruebas'}
        confirmLabel={p.marking?.isTest ? 'Marcar como de prueba' : 'Quitar de pruebas'}
        destructive={!!p.marking?.isTest}
        description={p.marking?.isTest ? <p>«{p.marking.certificate.name}» quedará solo para las pruebas de firma de la entidad: dejará de firmar documentos reales.</p> : <p>«{p.marking?.certificate.name}» dejará de usarse en las pruebas y volverá a poder firmar documentos reales de sus usuarios.</p>}
        onConfirm={p.confirmMark}
      />
    </section>
  );
};
