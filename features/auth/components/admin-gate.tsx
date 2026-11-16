'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type JSX } from 'react';
import { ADMIN_ENABLED } from '@/lib/env';
import type { RequireAuthProps } from '../types';
import { AuthLoading } from './auth-screens';
import { RequireAuth } from './require-auth';

// Admin route group guard: without admin access in this build (desktop without APP__API__URL) it sends the user to /sign
export const AdminGate = ({ children }: RequireAuthProps): JSX.Element => {
  const router = useRouter();

  useEffect(() => {
    if (!ADMIN_ENABLED) router.replace('/sign');
  }, [router]);

  if (!ADMIN_ENABLED) return <AuthLoading />;
  return <RequireAuth>{children}</RequireAuth>;
};
