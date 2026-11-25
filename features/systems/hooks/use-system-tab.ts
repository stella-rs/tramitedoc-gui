'use client';

import { useHashTab } from '@/hooks/use-hash-tab';
import { parseSystemTab } from '../lib/system-tabs';
import type { UseSystemTabResult } from '../types';

// Active tab of /system/<slug>, kept in the URL hash (#logos)
export const useSystemTab = (): UseSystemTabResult => useHashTab(parseSystemTab);
