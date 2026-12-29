'use client';

import { ExternalLink, Info, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useMemo, type JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { formatDateTime } from '@/lib/format';
import { realCertificates } from '../lib/certificate-filters';
import type { TenantCertificatesPanelProps } from '../types';
import { CertificateHolder } from './certificate-holder';
import { CertificateValidity } from './certificate-validity';

// Certificados tab of an entity: its real certificates, read-only (the entity's SGD manages them)
export const TenantCertificatesPanel = ({ tenant, query }: TenantCertificatesPanelProps): JSX.Element => {
  const rows = useMemo(() => realCertificates(query.data?.certificates ?? []), [query.data]);

  return (
    <section aria-label="Certificados de la entidad" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="flex max-w-2xl items-start gap-3 rounded-lg border bg-surface p-3 text-xs text-muted-foreground">
          <Info size={15} className="mt-0.5 shrink-0 text-brand" />
          <span>Se administran desde el SGD de la entidad (Configuración → Firma Digital). Aquí solo se consultan.</span>
        </p>
        <Button asChild variant="outline" size="sm" className="gap-1.5">
          <Link href={`/certificate/?tenant=${encodeURIComponent(tenant.id)}`}>
            <ExternalLink size={13} /> Ver en Certificados
          </Link>
        </Button>
      </div>
      <ApiErrorAlert error={query.error} />

      <Table>
        <THead>
          <tr>
            <Th>Certificado</Th>
            <Th>Titular</Th>
            <Th>Estado</Th>
            <Th>Vence</Th>
            <Th>Otros autorizados</Th>
            <Th>Último uso</Th>
          </tr>
        </THead>
        <tbody>
          {query.loading && !query.data ? (
            <EmptyRow colSpan={6}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : rows.length === 0 ? (
            <EmptyRow colSpan={6}>El SGD de la entidad aún no ha subido certificados.</EmptyRow>
          ) : (
            rows.map((c) => (
              <Tr key={c.id}>
                <Td>
                  <p className="font-semibold">{c.name}</p>
                  <p className="max-w-80 truncate text-[11px] text-muted-foreground" title={`${c.subject}\nEmisor: ${c.issuer}`}>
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
                <Td className="text-xs" title={c.allowed_subjects.join('\n') || undefined}>
                  {c.allowed_subjects.length ? <Badge variant="secondary">{c.allowed_subjects.length}</Badge> : <span className="text-muted-foreground">Ninguno</span>}
                </Td>
                <Td className="text-xs whitespace-nowrap">{formatDateTime(c.last_used_at)}</Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>
      {query.data && <p className="text-xs text-muted-foreground">{rows.length} certificado(s) para documentos reales.</p>}
    </section>
  );
};
