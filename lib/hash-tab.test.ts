import { describe, expect, it } from 'vitest';
import { parseHashTab } from './hash-tab';

const TABS = [{ value: 'resumen' }, { value: 'logos' }] as const;

describe('parseHashTab', () => {
  it('reads a known tab, ignoring the # and case', () => {
    expect(parseHashTab('#LOGOS', TABS, 'resumen')).toBe('logos');
    expect(parseHashTab('logos', TABS, 'resumen')).toBe('logos');
  });

  it('falls back for an empty or unknown hash', () => {
    expect(parseHashTab('', TABS, 'resumen')).toBe('resumen');
    expect(parseHashTab('#otra', TABS, 'resumen')).toBe('resumen');
  });
});
