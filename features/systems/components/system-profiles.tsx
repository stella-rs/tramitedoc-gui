'use client';

import { ExternalLink, FileStack, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useState, type JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyRow, Table, Td, Th, THead, Tr } from '@/components/ui/table';
import { SgdPresetsDialog } from '@/features/profiles/components/sgd-presets-dialog';
import type { SystemProfilesProps } from '../types';

// Perfiles tab: the profiles this system can sign with (its own and the global ones); they are edited in /profile
export const SystemProfiles = ({ apiKey, rows, loading, loaded, error, onCreated }: SystemProfilesProps): JSX.Element => {
  const [presetsOpen, setPresetsOpen] = useState(false);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted-foreground">
          Un sistema firma con <code className="font-mono text-xs">profile_id</code> usando sus perfiles propios o los globales. El tipo de sello de cada perfil decide qué logo del sistema se estampa.
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={(): void => setPresetsOpen(true)}>
            <FileStack size={14} /> Perfiles del SGD
          </Button>
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link href="/profile">
              <ExternalLink size={14} /> Gestionar perfiles
            </Link>
          </Button>
        </div>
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
            <EmptyRow colSpan={4}>
              <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-4">
                <p>Este sistema no tiene perfiles propios ni hay perfiles globales.</p>
                <Button size="sm" className="gap-1.5" onClick={(): void => setPresetsOpen(true)}>
                  <FileStack size={14} /> Crear perfiles del SGD
                </Button>
              </div>
            </EmptyRow>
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
      {presetsOpen && <SgdPresetsDialog open onOpenChange={setPresetsOpen} owners={[{ id: apiKey.id, name: apiKey.name, is_active: apiKey.is_active }]} existing={rows.map((r) => ({ name: r.profile.name, key_id: r.profile.key_id }))} defaultKeyId={apiKey.id} onCreated={onCreated} />}
    </div>
  );
};
