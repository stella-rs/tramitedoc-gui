'use client';

import { ExternalLink, Loader2 } from 'lucide-react';
import Link from 'next/link';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import type { SystemProfilesProps } from '../types';

// Perfiles tab: the profiles this system can sign with (its own and the global ones); they are edited in /profile
export const SystemProfiles = ({ rows, loading, loaded, error }: SystemProfilesProps): JSX.Element => (
  <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="max-w-2xl text-sm text-muted-foreground">
        Un sistema firma con <code className="font-mono text-xs">profile_id</code> usando sus perfiles propios o los globales. El tipo de sello de cada perfil decide qué logo del sistema se estampa.
      </p>
      <Button asChild variant="outline" size="sm" className="gap-1.5">
        <Link href="/profile">
          <ExternalLink size={14} /> Gestionar perfiles
        </Link>
      </Button>
    </div>
    <ApiErrorAlert error={error} />
    <Table>
      <THead>
        <tr>
          <Th>Perfil</Th>
          <Th>Ámbito</Th>
          <Th>Tipo de sello</Th>
          <Th>Detalle</Th>
        </tr>
      </THead>
      <tbody>
        {loading && !loaded ? (
          <EmptyRow colSpan={4}>
            <Loader2 size={18} className="mx-auto animate-spin text-brand" />
          </EmptyRow>
        ) : rows.length === 0 ? (
          <EmptyRow colSpan={4}>Este sistema no tiene perfiles propios ni hay perfiles globales.</EmptyRow>
        ) : (
          rows.map(({ profile, scope, stampLabel, detail }) => (
            <Tr key={profile.id}>
              <Td>
                <p className="font-medium">{profile.name}</p>
                {profile.reason && <p className="text-xs text-muted-foreground">{profile.reason}</p>}
              </Td>
              <Td>
                <Badge variant={scope === 'propio' ? 'default' : 'outline'}>{scope === 'propio' ? 'Propio' : 'Global'}</Badge>
              </Td>
              <Td>
                <Badge variant="secondary">{stampLabel}</Badge>
              </Td>
              <Td className="text-xs text-muted-foreground">{detail || '—'}</Td>
            </Tr>
          ))
        )}
      </tbody>
    </Table>
  </div>
);
