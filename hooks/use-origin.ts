'use client';

import { useSyncExternalStore } from 'react';

const noSubscribe = (): (() => void) => (): void => {};
const getOrigin = (): string => window.location.origin;
const getServerOrigin = (): string => '';

// Browser origin; empty while prerendering and during hydration, so server and client HTML match
export const useOrigin = (): string => useSyncExternalStore(noSubscribe, getOrigin, getServerOrigin);
