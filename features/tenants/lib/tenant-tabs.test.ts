import { describe, expect, it } from 'vitest';
import { parseTenantTab, TENANT_TABS } from './tenant-tabs';

describe('parseTenantTab', () => {
  it('reads the tab from the hash and falls back to the summary', () => {
    expect(parseTenantTab('#templates')).toBe('templates');
    expect(parseTenantTab('#CERTIFICATES')).toBe('certificates');
    expect(parseTenantTab('#otra')).toBe('summary');
    expect(parseTenantTab('#sgd')).toBe('sgd');
    expect(parseTenantTab('#stamps')).toBe('stamps');
    expect(parseTenantTab('#plantillas-prueba')).toBe('templates');
    expect(parseTenantTab('#test-certificates')).toBe('test-certificates');
  });

  it('keeps the tabs in display order', () => {
    expect(TENANT_TABS.map((t) => t.value)).toEqual(['summary', 'sgd', 'users', 'certificates', 'logos', 'templates', 'stamps', 'test-certificates', 'tests']);
  });

  it('still opens links with the old Spanish names', () => {
    expect(parseTenantTab('#resumen')).toBe('summary');
    expect(parseTenantTab('#certificados')).toBe('certificates');
    expect(parseTenantTab('#plantillas')).toBe('templates');
    expect(parseTenantTab('#sellos')).toBe('stamps');
    expect(parseTenantTab('#certificados-prueba')).toBe('test-certificates');
    expect(parseTenantTab('#pruebas')).toBe('tests');
  });
});
