'use client';

import { useState } from 'react';
import { useAdminSession } from '@/features/auth/hooks/use-admin-session';
import type { SignPageModel, SignSource, SignerMode } from '../types';

// Firmar page: Firma Digital / Visto Bueno, and the certificate source (local agent or server test certificate)
export const useSignPage = (): SignPageModel => {
  const [mode, setMode] = useState<SignerMode>('firma');
  const [source, setSource] = useState<SignSource>('agent');
  const session = useAdminSession();
  return { mode, setMode, source, setSource, session };
};
