import { describe, expect, it } from 'vitest';
import { parseTenantTab, TENANT_TABS } from './tenant-tabs';

describe('parseTenantTab', () => {
  it('reads the tab from the hash and falls back to the summary', () => {
    expect(parseTenantTab('#plantillas')).toBe('plantillas');
    expect(parseTenantTab('#CERTIFICADOS')).toBe('certificados');
    expect(parseTenantTab('#otra')).toBe('resumen');
    expect(parseTenantTab('#sgd')).toBe('sgd');
    expect(parseTenantTab('#sellos')).toBe('sellos');
    expect(parseTenantTab('#plantillas-prueba')).toBe('plantillas');
    expect(parseTenantTab('#certificados-prueba')).toBe('certificados-prueba');
  });

  it('keeps the tabs in display order', () => {
    expect(TENANT_TABS.map((t) => t.value)).toEqual(['resumen', 'sgd', 'certificados', 'logos', 'plantillas', 'sellos', 'certificados-prueba', 'pruebas']);
  });
});
