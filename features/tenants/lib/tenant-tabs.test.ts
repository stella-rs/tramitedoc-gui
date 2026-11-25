import { describe, expect, it } from 'vitest';
import { parseTenantTab, TENANT_TABS } from './tenant-tabs';

describe('parseTenantTab', () => {
  it('reads the tab from the hash and falls back to the summary', () => {
    expect(parseTenantTab('#plantillas')).toBe('plantillas');
    expect(parseTenantTab('#CERTIFICADOS')).toBe('certificados');
    expect(parseTenantTab('#otra')).toBe('resumen');
    expect(parseTenantTab('#sgd')).toBe('sgd');
  });

  it('keeps the tabs in display order', () => {
    expect(TENANT_TABS.map((t) => t.value)).toEqual(['resumen', 'sgd', 'logos', 'plantillas', 'certificados', 'pruebas']);
  });
});
