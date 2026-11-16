'use client';

import { createContext } from 'react';
import type { AuthState } from '../types';

// Filled by AuthProvider; read through useAuth
export const AuthContext = createContext<AuthState | null>(null);
