import type { ComponentType, ReactNode } from 'react';
import type { ActionQueryState } from '@/hooks/types';
import type { AgentInfo } from '@/features/agent/types';
import type { AuditEntry, AuditPage } from '@/features/audit/types';

// GET /api/health (public)
export interface Health {
  status: string;
  version: string;
  service: string;
}

// The fields of a system (API key) the home counts read
export interface HomeKey {
  id: string;
  is_active: boolean;
  expires_at?: string | null;
}

// GET /api/admin/keys
export interface HomeKeyList {
  keys: HomeKey[];
  total: number;
}

// The fields of a signing profile the home counts read (key_id null = global)
export interface HomeProfile {
  id: string;
  key_id: string | null;
}

// GET /api/admin/profiles
export interface HomeProfileList {
  profiles: HomeProfile[];
  total: number;
}

// The fields of a stored certificate the home counts read
export interface HomeCertificate {
  id: string;
  is_active: boolean;
  not_before: string;
  not_after: string;
}

// GET /api/admin/certificates
export interface HomeCertificateList {
  certificates: HomeCertificate[];
  total: number;
}

// Overall platform state shown in the hero
export type PlatformState = 'checking' | 'ok' | 'degraded' | 'down';

// One onboarding checklist item
export interface SetupStep {
  id: string;
  title: string;
  detail: string;
  to: string;
  done: boolean;
}

export interface UseHomePageResult {
  apiUrl: string;
  // null on the web console (no local agent)
  agentInfo: AgentInfo | null;
  health: ActionQueryState<Health>;
  keys: ActionQueryState<HomeKeyList>;
  profiles: ActionQueryState<HomeProfileList>;
  certificates: ActionQueryState<HomeCertificateList>;
  audit: ActionQueryState<AuditPage>;
  platform: PlatformState;
  activeKeys: number;
  globalProfiles: number;
  validCertificates: number;
  expiringCertificates: number;
  recent: AuditEntry[];
  failures: number;
  successRate: number | null;
  steps: SetupStep[];
}

export interface HomeIconProps {
  size?: number;
  className?: string;
}

export interface StatCardProps {
  icon: ComponentType<HomeIconProps>;
  title: string;
  to?: string;
  loading?: boolean;
  value: ReactNode;
  children?: ReactNode;
}

export interface ServiceRowProps {
  icon: ComponentType<HomeIconProps>;
  name: string;
  state: 'checking' | 'ok' | 'off' | 'error';
  label: string;
  detail: ReactNode;
  to?: string;
}

export interface RecentActivityProps {
  entries: AuditEntry[];
  loading: boolean;
}

export interface SetupChecklistProps {
  steps: SetupStep[];
}
