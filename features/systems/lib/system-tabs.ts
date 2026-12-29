import { parseHashTab } from '@/lib/hash-tab';
import type { SystemTab } from '../types';

// Tabs of /system/<slug>, in order, with their Spanish labels
export const SYSTEM_TABS: { value: SystemTab; label: string }[] = [
  { value: 'summary', label: 'Resumen' },
  { value: 'logos', label: 'Logos' },
  { value: 'tests', label: 'Pruebas' },
];

export const DEFAULT_SYSTEM_TAB: SystemTab = 'summary';

// Spanish names used before, kept so saved links still open their tab
const TAB_ALIASES: Record<string, SystemTab> = { resumen: 'summary', pruebas: 'tests' };

// The tab in the URL hash (#logos); anything else is the default tab
export const parseSystemTab = (hash: string): SystemTab => TAB_ALIASES[hash.replace(/^#/, '').toLowerCase()] ?? parseHashTab(hash, SYSTEM_TABS, DEFAULT_SYSTEM_TAB);
