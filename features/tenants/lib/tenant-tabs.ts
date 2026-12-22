import { parseHashTab } from '@/lib/hash-tab';
import type { TenantTab } from '../types';

// Tabs of /tenant/<slug>, in order, with their Spanish labels
export const TENANT_TABS: { value: TenantTab; label: string }[] = [
  { value: 'resumen', label: 'Resumen' },
  { value: 'sgd', label: 'SGD' },
  { value: 'certificados', label: 'Certificados' },
  { value: 'logos', label: 'Logos' },
  { value: 'plantillas', label: 'Plantillas' },
  { value: 'sellos', label: 'Sellos' },
  { value: 'certificados-prueba', label: 'Certificados de prueba' },
  { value: 'pruebas', label: 'Pruebas' },
];

export const DEFAULT_TENANT_TAB: TenantTab = 'resumen';

// The tab in the URL hash (#plantillas); anything else is the summary
// Old hashes that moved to another tab
const TAB_ALIASES: Record<string, TenantTab> = { 'plantillas-prueba': 'plantillas' };

export const parseTenantTab = (hash: string): TenantTab => TAB_ALIASES[hash.replace(/^#/, '').toLowerCase()] ?? parseHashTab(hash, TENANT_TABS, DEFAULT_TENANT_TAB);
