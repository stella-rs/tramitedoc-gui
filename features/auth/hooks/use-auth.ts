'use client';

import { use } from 'react';
import { AuthContext } from '../lib/auth-context';
import type { AuthState } from '../types';

// Signed-in Zitadel user, login/logout and the admin role; must be used inside AuthProvider
export const useAuth = (): AuthState => {
  const context = use(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
