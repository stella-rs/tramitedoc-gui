import { describe, expect, it } from 'vitest';
import { parseSystemTab, SYSTEM_TABS } from './system-tabs';

describe('parseSystemTab', () => {
  it('reads the tab from the hash', () => {
    expect(parseSystemTab('#logos')).toBe('logos');
    expect(parseSystemTab('#TESTS')).toBe('tests');
  });

  it('falls back to the summary', () => {
    expect(parseSystemTab('')).toBe('summary');
    expect(parseSystemTab('#otra')).toBe('summary');
    expect(parseSystemTab('#profiles')).toBe('summary');
  });

  it('keeps the tabs in display order', () => {
    expect(SYSTEM_TABS.map((t) => t.label)).toEqual(['Resumen', 'Logos', 'Pruebas']);
  });

  it('still opens links with the old Spanish names', () => {
    expect(parseSystemTab('#resumen')).toBe('summary');
    expect(parseSystemTab('#pruebas')).toBe('tests');
  });
});
