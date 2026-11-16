'use client';

import { useMemo } from 'react';
import { useAgentWebSocket } from '@/features/agent/hooks/use-agent-websocket';
import { config } from '@/lib/env';
import { countActiveKeys, countGlobalProfiles } from '../lib/home-stats';
import type { UseHomePageResult } from '../types';
import { useGetHealth } from './use-get-health';
import { useGetKeySummary } from './use-get-key-summary';
import { useGetProfileSummary } from './use-get-profile-summary';
import { useGetRecentAudit } from './use-get-recent-audit';

// Platform status: API health, local agent, systems, profiles and recent signatures
export const useHomePage = (): UseHomePageResult => {
  const { agentInfo } = useAgentWebSocket();
  const health = useGetHealth();
  const keys = useGetKeySummary();
  const profiles = useGetProfileSummary();
  const audit = useGetRecentAudit();

  const activeKeys = useMemo(() => countActiveKeys(keys.data?.keys ?? []), [keys.data]);
  const globalProfiles = useMemo(() => countGlobalProfiles(profiles.data?.profiles ?? []), [profiles.data]);
  const recent = useMemo(() => audit.data?.audit ?? [], [audit.data]);

  return {
    apiUrl: config.apiUrl,
    agentInfo,
    health,
    keys,
    profiles,
    audit,
    activeKeys,
    globalProfiles,
    recentCount: recent.length,
    failures: recent.filter((e) => !e.success).length,
    lastSignatureAt: recent[0]?.ts ?? null,
  };
};
