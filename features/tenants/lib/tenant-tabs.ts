import { parseHashTab } from '@/lib/hash-tab';
import type { TenantTab } from '../types';

// Tabs of /tenant/<slug>, in order, with their Spanish labels
export const TENANT_TABS: { value: TenantTab; label: string }[] = [
  { value: 'summary', label: 'Resumen' },
  { value: 'sgd', label: 'SGD' },
  { value: 'users', label: 'Usuarios' },
  { value: 'certificates', label: 'Certificados' },
  { value: 'logos', label: 'Logos' },
  { value: 'templates', label: 'Plantillas' },
  { value: 'stamps', label: 'Sellos' },
  { value: 'test-certificates', label: 'Certificados de prueba' },
  { value: 'tests', label: 'Pruebas' },
];

export const DEFAULT_TENANT_TAB: TenantTab = 'summary';

// The tab in the URL hash (#templates); anything else is the summary
// Old hashes that moved to another tab
const TAB_ALIASES: Record<string, TenantTab> = { resumen: 'summary', certificados: 'certificates', plantillas: 'templates', 'plantillas-prueba': 'templates', sellos: 'stamps', 'certificados-prueba': 'test-certificates', pruebas: 'tests' };

export const parseTenantTab = (hash: string): TenantTab => TAB_ALIASES[hash.replace(/^#/, '').toLowerCase()] ?? parseHashTab(hash, TENANT_TABS, DEFAULT_TENANT_TAB);
