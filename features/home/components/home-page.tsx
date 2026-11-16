'use client';

import { Activity, ClipboardList, KeyRound, Server, Stamp } from 'lucide-react';
import Link from 'next/link';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Button } from '@/components/ui/button';
import { AgentStatusBadge } from '@/features/agent/components/agent-status-badge';
import { formatDateTime } from '@/lib/format';
import { useHomePage } from '../hooks/use-home-page';
import { StatCard } from './stat-card';
import { StatBig, StatSmall, StatSpinner } from './stat-text';

// / (admin): status of the signing platform
export const HomePage = (): JSX.Element => {
  const { apiUrl, agentInfo, health, keys, profiles, audit, activeKeys, globalProfiles, recentCount, failures, lastSignatureAt } = useHomePage();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <section aria-labelledby="home-title" className="relative overflow-hidden rounded-2xl border bg-surface p-6 md:p-10">
        <span aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-brand-soft blur-3xl" />
        {/* eslint-disable-next-line @next/next/no-img-element -- static export: no image optimization */}
        <img src="/logo.png" alt="" aria-hidden="true" className="pointer-events-none absolute top-1/2 right-6 hidden size-48 -translate-y-1/2 object-contain md:block lg:right-12 lg:size-56" />
        <p className="inline-flex items-center rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-medium text-brand">Inicio</p>
        <h1 id="home-title" className="mt-5 max-w-2xl text-3xl leading-tight font-bold tracking-tight text-balance md:text-[2.5rem] md:leading-[1.15]">
          Consola de <span className="bg-linear-to-r from-brand to-brand-vivid bg-clip-text text-transparent">Tramitedoc.</span>
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">Estado de la plataforma de firma digital: API, agente local, sistemas conectados y uso reciente.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" className="rounded-full font-semibold">
            <Link href="/system/">Administrar sistemas</Link>
          </Button>
          <Button asChild size="lg" variant="secondary" className="rounded-full font-semibold">
            <Link href="/profile/">Perfiles de firma</Link>
          </Button>
        </div>
      </section>

      <ApiErrorAlert error={keys.error ?? audit.error} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Server} title="API (tramitedoc-api)">
          {health.loading ? (
            <StatSpinner />
          ) : health.data ? (
            <>
              <StatBig>
                <span className="text-success">{health.data.status}</span>
              </StatBig>
              <StatSmall>
                {health.data.service} v{health.data.version}
              </StatSmall>
            </>
          ) : (
            <>
              <StatBig>
                <span className="text-destructive">sin conexión</span>
              </StatBig>
              <StatSmall>{health.error?.message ?? 'Error inesperado.'}</StatSmall>
            </>
          )}
          <StatSmall>
            <code>{apiUrl}</code>
          </StatSmall>
        </StatCard>

        <StatCard icon={Activity} title="Agente local" to="/sign/">
          <AgentStatusBadge agentInfo={agentInfo} />
          <StatSmall>{agentInfo.status === 'connected' ? `Plataforma: ${agentInfo.platform ?? '—'}` : 'Necesario solo para las pruebas de Firmar / Validar en este equipo.'}</StatSmall>
        </StatCard>

        <StatCard icon={KeyRound} title="Sistemas" to="/system/">
          {keys.loading ? <StatSpinner /> : <StatBig>{keys.data ? activeKeys : '—'}</StatBig>}
          <StatSmall>activos de {keys.data?.total ?? 0} registrados</StatSmall>
        </StatCard>

        <StatCard icon={Stamp} title="Perfiles de firma" to="/profile/">
          {profiles.loading ? <StatSpinner /> : <StatBig>{profiles.data?.total ?? '—'}</StatBig>}
          <StatSmall>{profiles.error ? `No disponible: ${profiles.error.message}` : `${globalProfiles} globales`}</StatSmall>
        </StatCard>

        <StatCard icon={ClipboardList} title="Firmas recientes" to="/audit/">
          {audit.loading ? <StatSpinner /> : <StatBig>{audit.data ? recentCount : '—'}</StatBig>}
          <StatSmall>
            últimos registros · {failures} con error
            {lastSignatureAt && ` · última ${formatDateTime(lastSignatureAt)}`}
          </StatSmall>
        </StatCard>
      </div>
    </div>
  );
};
