'use client';

import type { JSX } from 'react';
import { themeInitScript } from './theme';

// Pre-paint theme script, server HTML only: creating the <script> on the client triggers a React 19 warning
export const ThemeScript = (): JSX.Element | null => (typeof window === 'undefined' ? <script dangerouslySetInnerHTML={{ __html: themeInitScript }} /> : null);
