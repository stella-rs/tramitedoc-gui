'use client';

import { useState } from 'react';
import type { SignPageModel, SignerMode } from '../types';

// Firma Digital / Visto Bueno switch of the Firmar page
export const useSignPage = (): SignPageModel => {
  const [mode, setMode] = useState<SignerMode>('firma');
  return { mode, setMode };
};
