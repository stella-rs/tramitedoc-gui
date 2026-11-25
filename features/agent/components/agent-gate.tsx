'use client';

import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, type JSX } from 'react';
import { AGENT_ENABLED } from '@/lib/env';
import type { AgentGateProps } from '../types';

// Agent route guard: the web console is admin-only, so /sign and /validate send it home
export const AgentGate = ({ children }: AgentGateProps): JSX.Element => {
  const router = useRouter();

  useEffect(() => {
    if (!AGENT_ENABLED) router.replace('/');
  }, [router]);

  if (!AGENT_ENABLED)
    return (
      <div className="flex justify-center py-16">
        <Loader2 size={28} className="animate-spin text-brand" />
      </div>
    );
  return <>{children}</>;
};
