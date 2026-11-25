import { describe, expect, it } from 'vitest';
import { HOME_ITEM, NAV_SECTIONS, breadcrumbTrail, currentNavLabel, visibleSections } from './nav-items';
import type { NavAccess } from './types';

// Web console (admin only), desktop with the API (everything) and desktop without it (agent only)
const WEB: NavAccess = { admin: true, agent: false };
const FULL: NavAccess = { admin: true, agent: true };
const AGENT_ONLY: NavAccess = { admin: false, agent: true };

describe('currentNavLabel', () => {
  it('resolves the current page, including sub-paths', () => {
    expect(currentNavLabel('/', FULL)).toBe('Inicio');
    expect(currentNavLabel('/profile', FULL)).toBe('Perfiles de firma');
    expect(currentNavLabel('/profile/abc', FULL)).toBe('Perfiles de firma');
  });

  it('ignores the trailing slash of the static export', () => {
    expect(currentNavLabel('/system/', FULL)).toBe('Sistemas');
    expect(currentNavLabel('/', FULL)).toBe('Inicio');
  });

  it('does not match a page by a shared prefix', () => {
    expect(currentNavLabel('/signx', FULL)).toBe('No encontrado');
  });

  it('hides admin pages when the build has no admin access', () => {
    expect(currentNavLabel('/system', AGENT_ONLY)).toBe('No encontrado');
    expect(currentNavLabel('/sign', AGENT_ONLY)).toBe('Firmar');
  });

  it('hides the agent pages on the admin-only web console', () => {
    expect(currentNavLabel('/sign', WEB)).toBe('No encontrado');
    expect(currentNavLabel('/validate/', WEB)).toBe('No encontrado');
    expect(currentNavLabel('/tenant/abc', WEB)).toBe('Entidades');
  });
});

describe('breadcrumbTrail', () => {
  it('links the section and names the sub-page', () => {
    expect(breadcrumbTrail('/system', FULL)).toEqual([{ label: 'Sistemas' }]);
    expect(breadcrumbTrail('/system/abc123', FULL)).toEqual([{ label: 'Sistemas', to: '/system' }, { label: 'abc123' }]);
    expect(breadcrumbTrail('/system/abc123/', FULL, 'SGD (dev)')).toEqual([{ label: 'Sistemas', to: '/system' }, { label: 'SGD (dev)' }]);
  });

  it('keeps home and unknown pages to a single crumb', () => {
    expect(breadcrumbTrail('/', FULL)).toEqual([{ label: 'Inicio' }]);
    expect(breadcrumbTrail('/nope', FULL)).toEqual([{ label: 'No encontrado' }]);
  });
});

describe('visibleSections', () => {
  const titles = (access: NavAccess): string[] => visibleSections(access).map((s) => s.title);

  it('drops the "Agente local" section on the web', () => {
    expect(titles(WEB)).toEqual(['Administración', 'Consola']);
  });

  it('keeps every section on desktop with the API', () => {
    expect(titles(FULL)).toEqual(['Administración', 'Agente local', 'Consola']);
  });

  it('shows only the agent and settings on desktop without the API', () => {
    expect(titles(AGENT_ONLY)).toEqual(['Agente local', 'Consola']);
  });
});

describe('NAV_SECTIONS', () => {
  it('keeps the home page out of the groups', () => {
    expect(NAV_SECTIONS.flatMap((s) => s.items)).not.toContainEqual(HOME_ITEM);
  });
});
