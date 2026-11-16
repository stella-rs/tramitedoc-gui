'use client';

import { ArrowRight, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import type { JSX } from 'react';
import { ApiErrorAlert } from '@/components/layout/api-error-alert';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useHomePage } from '../hooks/use-home-page';
import { EXPIRY_WARNING_DAYS } from '../lib/home-stats';
import type { PlatformState } from '../types';
import { HeroIllustration } from './hero-illustration';
import { AgentIcon, ApiIcon, CertificateIcon, SignatureIcon, StampIcon, SystemsIcon } from './home-icons';
import { RecentActivity } from './recent-activity';
import { ServiceRow } from './service-row';
import { SetupChecklist } from './setup-checklist';
import { StatCard } from './stat-card';

const PLATFORM: Record<PlatformState, { label: string; pill: string; dot: string }> = {
  checking: { label: 'Comprobando servicios…', pill: 'bg-secondary text-muted-foreground', dot: 'animate-pulse bg-warning' },
  ok: { label: 'Plataforma operativa', pill: 'bg-success/10 text-success', dot: 'bg-success' },
  degraded: { label: 'Servicio parcial', pill: 'bg-warning/10 text-warning', dot: 'bg-warning' },
  down: { label: 'API sin conexión', pill: 'bg-destructive/10 text-destructive', dot: 'bg-destructive' },
};

// / (admin): overview of the signing platform
export const HomePage = (): JSX.Element => {
  const h = useHomePage();
  const platform = PLATFORM[h.platform];
  const agentConnected = h.agentInfo.status === 'connected';
  const setupPending = h.steps.some((s) => !s.done);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <section aria-labelledby="home-title" className="relative overflow-hidden rounded-2xl border bg-surface">
        <span aria-hidden="true" className="pointer-events-none absolute -top-32 -right-20 size-96 rounded-full bg-brand-soft blur-3xl" />
        <div className="relative grid items-center gap-6 p-6 md:grid-cols-[1.25fr_1fr] md:p-10">
          <div>
            <p className={cn('inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium', platform.pill)}>
              <span className={cn('size-1.5 rounded-full', platform.dot)} />
              {platform.label}
            </p>
            <h1 id="home-title" className="mt-5 text-3xl leading-tight font-bold tracking-tight text-balance md:text-[2.6rem] md:leading-[1.1]">
              Firma digital con <span className="bg-linear-to-r from-brand to-brand-vivid bg-clip-text text-transparent">custodia central.</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground">Tramitedoc firma en PAdES por cada sistema conectado: guarda los certificados cifrados, exige MFA de Zitadel al firmante y registra cada firma.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full font-semibold">
                <Link href="/system/">
                  Administrar sistemas <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary" className="rounded-full font-semibold">
                <Link href="/certificate/">
                  <ShieldCheck aria-hidden="true" /> Certificados
                </Link>
              </Button>
            </div>
          </div>
          <div className="mx-auto hidden w-full max-w-sm md:block">
            <HeroIllustration />
          </div>
        </div>
      </section>

      <ApiErrorAlert error={h.keys.error ?? h.audit.error} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={SystemsIcon} title="Sistemas activos" to="/system/" loading={h.keys.loading} value={h.keys.data ? h.activeKeys : '—'}>
          de {h.keys.data?.total ?? 0} registrados
        </StatCard>
        <StatCard icon={CertificateIcon} title="Certificados vigentes" to="/certificate/" loading={h.certificates.loading} value={h.certificates.data ? h.validCertificates : '—'}>
          {h.certificates.error ? (
            `No disponible: ${h.certificates.error.message}`
          ) : h.expiringCertificates > 0 ? (
            <span className="font-medium text-warning">
              {h.expiringCertificates} vence{h.expiringCertificates === 1 ? '' : 'n'} en menos de {EXPIRY_WARNING_DAYS} días
            </span>
          ) : (
            `de ${h.certificates.data?.total ?? 0} en custodia`
          )}
        </StatCard>
        <StatCard icon={StampIcon} title="Perfiles de firma" to="/profile/" loading={h.profiles.loading} value={h.profiles.data?.total ?? '—'}>
          {h.profiles.error ? `No disponible: ${h.profiles.error.message}` : `${h.globalProfiles} globales · resto por sistema`}
        </StatCard>
        <StatCard icon={SignatureIcon} title="Firmas recientes" to="/audit/" loading={h.audit.loading} value={h.audit.data ? h.recent.length : '—'}>
          {h.successRate === null ? 'sin registros todavía' : `${h.successRate}% correctas · ${h.failures} con error`}
        </StatCard>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <RecentActivity entries={h.recent} loading={h.audit.loading} />

        <div className="space-y-6">
          <section aria-labelledby="services-title" className="rounded-xl border bg-background">
            <h2 id="services-title" className="border-b px-5 py-4 text-sm font-semibold">
              Servicios
            </h2>
            <div className="divide-y">
              <ServiceRow
                icon={ApiIcon}
                name="API de firma"
                state={h.health.loading ? 'checking' : h.health.data ? 'ok' : 'error'}
                label={h.health.loading ? 'Comprobando' : h.health.data ? 'En línea' : 'Sin conexión'}
                detail={h.health.data ? <code className="font-mono">{`v${h.health.data.version} · ${h.apiUrl}`}</code> : (h.health.error?.message ?? h.apiUrl)}
              />
              <ServiceRow
                icon={AgentIcon}
                name="Agente local"
                to="/sign/"
                state={agentConnected ? 'ok' : h.agentInfo.status === 'connecting' ? 'checking' : 'off'}
                label={agentConnected ? 'Conectado' : h.agentInfo.status === 'connecting' ? 'Conectando' : 'Apagado'}
                detail={agentConnected ? `v${h.agentInfo.version ?? '—'} · ${h.agentInfo.platform ?? '—'}` : 'Opcional: solo para firmar o validar en este equipo'}
              />
            </div>
          </section>

          {setupPending && <SetupChecklist steps={h.steps} />}
        </div>
      </div>

      {!setupPending && (
        <p className="text-center text-xs text-muted-foreground">
          Puesta en marcha completa: sistemas, certificados, perfiles y firmas en funcionamiento.
        </p>
      )}
    </div>
  );
};
