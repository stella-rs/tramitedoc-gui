import { describe, expect, it } from 'vitest';
import { parseSystemTab, SYSTEM_TABS } from './system-tabs';

describe('parseSystemTab', () => {
  it('reads the tab from the hash', () => {
    expect(parseSystemTab('#logos')).toBe('logos');
    expect(parseSystemTab('#PRUEBAS')).toBe('pruebas');
    expect(parseSystemTab('perfiles')).toBe('perfiles');
  });

  it('falls back to the summary', () => {
    expect(parseSystemTab('')).toBe('resumen');
    expect(parseSystemTab('#otra')).toBe('resumen');
  });

  it('keeps the tabs in display order', () => {
    expect(SYSTEM_TABS.map((t) => t.label)).toEqual(['Resumen', 'Logos', 'Pruebas', 'Perfiles']);
  });
});
