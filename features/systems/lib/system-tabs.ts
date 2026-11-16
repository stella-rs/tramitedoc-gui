import type { SystemTab } from '../types';

// Tabs of /system/<slug>, in order, with their Spanish labels
export const SYSTEM_TABS: { value: SystemTab; label: string }[] = [
  { value: 'resumen', label: 'Resumen' },
  { value: 'logos', label: 'Logos' },
  { value: 'pruebas', label: 'Pruebas' },
  { value: 'perfiles', label: 'Perfiles' },
];

export const DEFAULT_SYSTEM_TAB: SystemTab = 'resumen';

// The tab in the URL hash (#logos); anything else is the default tab
export const parseSystemTab = (hash: string): SystemTab => {
  const value = hash.replace(/^#/, '').toLowerCase();
  return SYSTEM_TABS.find((t) => t.value === value)?.value ?? DEFAULT_SYSTEM_TAB;
};
