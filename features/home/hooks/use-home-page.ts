'use client';

import { useMemo } from 'react';
import { useOptionalAgent } from '@/features/agent/hooks/use-optional-agent';
import { config } from '@/lib/env';
import { certificateStats, countActiveKeys, setupSteps, successRate } from '../lib/home-stats';
import type { PlatformState, UseHomePageResult } from '../types';
import { useGetCertificateSummary } from './use-get-certificate-summary';
import { useGetHealth } from './use-get-health';
import { useGetKeySummary } from './use-get-key-summary';
import { useGetRecentAudit } from './use-get-recent-audit';

// Platform status: API health, local agent (desktop only), systems, certificates and recent signatures
export const useHomePage = (): UseHomePageResult => {
  // The web console has no agent: only the desktop app bundles it
  const agentInfo = useOptionalAgent()?.agentInfo ?? null;
  const health = useGetHealth();
  const keys = useGetKeySummary();
  const certificates = useGetCertificateSummary();
  const audit = useGetRecentAudit();

  const activeKeys = useMemo(() => countActiveKeys(keys.data?.keys ?? []), [keys.data]);
  const certs = useMemo(() => certificateStats(certificates.data?.certificates ?? []), [certificates.data]);
  const recent = useMemo(() => audit.data?.audit ?? [], [audit.data]);

  // The agent is optional (only for local tests): it never degrades the platform
  const platform: PlatformState = health.loading ? 'checking' : !health.data ? 'down' : keys.error || audit.error ? 'degraded' : 'ok';

  return {
    apiUrl: config.apiUrl,
    agentInfo,
    health,
    keys,
    certificates,
    audit,
    platform,
    activeKeys,
    validCertificates: certs.valid,
    expiringCertificates: certs.expiring,
    recent,
    failures: recent.filter((e) => !e.success).length,
    successRate: successRate(recent),
    steps: setupSteps({
      systems: keys.data?.total ?? 0,
      certificates: certificates.data?.total ?? 0,
      signatures: recent.filter((e) => e.success).length,
    }),
  };
};
