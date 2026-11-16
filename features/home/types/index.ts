import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ActionQueryState } from '@/hooks/types';
import type { AgentInfo } from '@/features/agent/types';
import type { AuditPage } from '@/features/audit/types';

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

export interface UseHomePageResult {
  apiUrl: string;
  agentInfo: AgentInfo;
  health: ActionQueryState<Health>;
  keys: ActionQueryState<HomeKeyList>;
  profiles: ActionQueryState<HomeProfileList>;
  audit: ActionQueryState<AuditPage>;
  activeKeys: number;
  globalProfiles: number;
  recentCount: number;
  failures: number;
  lastSignatureAt: string | null;
}

export interface StatCardProps {
  icon: LucideIcon;
  title: string;
  to?: string;
  children: ReactNode;
}

export interface StatTextProps {
  children: ReactNode;
}
