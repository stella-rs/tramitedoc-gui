'use client';

import { Info, Loader2 } from 'lucide-react';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Input } from '@/components/ui/form';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { CertificateValidity } from '@/features/certificates/components/certificate-validity';
import { OutdatedApiNotice } from '@/features/systems/components/outdated-api-notice';
import { formatDateTime } from '@/lib/format';
import { useTenantUsers } from '../hooks/use-tenant-users';
import type { TenantUsersProps } from '../types';

const OUTDATED = 'Esta versión de tramitedoc-api aún no recibe los usuarios del SGD. Actualiza y reinicia la API.';

// Usuarios tab: the active users of the entity's SGD (read-only, the SGD sends them) and their certificates
export const TenantUsers = (props: TenantUsersProps): JSX.Element => {
  const u = useTenantUsers(props);

  if (u.outdated) return <OutdatedApiNotice message={OUTDATED} />;

  return (
    <section aria-label="Usuarios del SGD" className="space-y-4">
      <p className="flex max-w-3xl items-start gap-3 rounded-lg border bg-surface p-3 text-xs text-muted-foreground">
        <Info size={15} className="mt-0.5 shrink-0 text-brand" />
        <span>Los usuarios activos del SGD, solo con su DNI y su nombre. El SGD los envía cada 5 minutos y al sincronizar: aquí solo se consultan. Un certificado es de quien tenga su mismo DNI; si alguien deja de estar activo sale de esta lista, pero sus certificados se conservan.</span>
      </p>
      <ApiErrorAlert error={u.error} />
      <Input type="search" aria-label="Buscar usuarios" className="h-8 w-64 text-xs" placeholder="Buscar nombre o DNI…" value={u.search} onChange={(e): void => u.setSearch(e.target.value)} />

      <Table>
        <THead>
          <tr>
            <Th>Nombre</Th>
            <Th>DNI</Th>
            <Th>Certificados</Th>
            <Th>Último cambio</Th>
          </tr>
        </THead>
        <tbody>
          {u.loading ? (
            <EmptyRow colSpan={4}>
              <Loader2 size={18} className="mx-auto animate-spin text-brand" />
            </EmptyRow>
          ) : u.rows.length === 0 ? (
            <EmptyRow colSpan={4}>{u.total ? 'Ningún usuario coincide con la búsqueda.' : 'El SGD aún no envió sus usuarios.'}</EmptyRow>
          ) : (
            u.rows.map(({ user, certificates }) => (
              <Tr key={user.dni}>
                <Td className="font-medium">{user.full_name}</Td>
                <Td className="font-mono text-xs">{user.dni}</Td>
                <Td className="text-xs">
                  {certificates.length ? (
                    <ul className="space-y-1">
                      {certificates.map((c) => (
                        <li key={c.id} className="flex flex-wrap items-center gap-1.5">
                          {c.name} <CertificateValidity certificate={c} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-muted-foreground">Ninguno</span>
                  )}
                </Td>
                <Td className="text-xs whitespace-nowrap">{formatDateTime(user.updated_at)}</Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>
      {u.total > 0 && (
        <p className="text-xs text-muted-foreground">
          {u.found === u.total ? `${u.total} usuario(s).` : `${u.found} de ${u.total} usuario(s).`}
          {u.found > u.rows.length && ` Se muestran los primeros ${u.rows.length}: usa el buscador para ver el resto.`}
        </p>
      )}
    </section>
  );
};
