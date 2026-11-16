import { describe, expect, it } from 'vitest';
import { HOME_ITEM, NAV_SECTIONS, breadcrumbTrail, currentNavLabel } from './nav-items';

describe('currentNavLabel', () => {
  it('resolves the current page, including sub-paths', () => {
    expect(currentNavLabel('/', true)).toBe('Inicio');
    expect(currentNavLabel('/profile', true)).toBe('Perfiles de firma');
    expect(currentNavLabel('/profile/abc', true)).toBe('Perfiles de firma');
  });

  it('ignores the trailing slash of the static export', () => {
    expect(currentNavLabel('/system/', true)).toBe('Sistemas');
    expect(currentNavLabel('/', true)).toBe('Inicio');
  });

  it('does not match a page by a shared prefix', () => {
    expect(currentNavLabel('/signx', true)).toBe('No encontrado');
  });

  it('hides admin pages when the build has no admin access', () => {
    expect(currentNavLabel('/system', false)).toBe('No encontrado');
    expect(currentNavLabel('/sign', false)).toBe('Firmar');
  });
});

describe('breadcrumbTrail', () => {
  it('links the section and names the sub-page', () => {
    expect(breadcrumbTrail('/system', true)).toEqual([{ label: 'Sistemas' }]);
    expect(breadcrumbTrail('/system/abc123', true)).toEqual([{ label: 'Sistemas', to: '/system' }, { label: 'abc123' }]);
    expect(breadcrumbTrail('/system/abc123/', true, 'SGD (dev)')).toEqual([{ label: 'Sistemas', to: '/system' }, { label: 'SGD (dev)' }]);
  });

  it('keeps home and unknown pages to a single crumb', () => {
    expect(breadcrumbTrail('/', true)).toEqual([{ label: 'Inicio' }]);
    expect(breadcrumbTrail('/nope', true)).toEqual([{ label: 'No encontrado' }]);
  });
});

describe('NAV_SECTIONS', () => {
  it('keeps the home page out of the groups', () => {
    expect(NAV_SECTIONS.flatMap((s) => s.items)).not.toContainEqual(HOME_ITEM);
  });
});
