import { describe, expect, it } from 'vitest';
import { HOME_ITEM, NAV_SECTIONS, breadcrumbTrail, currentNavLabel, visibleSections } from './nav-items';
import type { NavAccess } from './types';

// A build without the agent (not shipped today), desktop/web with the API (everything) and desktop without it (agent only)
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
    expect(currentNavLabel('/certificate/', FULL)).toBe('Certificados');
    expect(currentNavLabel('/', FULL)).toBe('Inicio');
  });

  it('does not match a page by a shared prefix', () => {
    expect(currentNavLabel('/signx', FULL)).toBe('No encontrado');
  });

  it('hides admin pages when the build has no admin access', () => {
    expect(currentNavLabel('/system', AGENT_ONLY)).toBe('No encontrado');
    expect(currentNavLabel('/sign', AGENT_ONLY)).toBe('Firmar');
  });

  it('hides the agent pages in a build without the agent', () => {
    expect(currentNavLabel('/sign', WEB)).toBe('No encontrado');
    expect(currentNavLabel('/validate/', WEB)).toBe('No encontrado');
    expect(currentNavLabel('/tenant/abc', WEB)).toBe('Entidades');
  });
});

describe('breadcrumbTrail', () => {
  it('links the section and names the sub-page', () => {
    expect(breadcrumbTrail('/tenant', FULL)).toEqual([{ label: 'Entidades' }]);
    // Not the URL segment: the prerender ('_') and the browser (the slug) must render the same text
    expect(breadcrumbTrail('/tenant/abc123', FULL)).toEqual([{ label: 'Entidades', to: '/tenant' }, { label: '…' }]);
    expect(breadcrumbTrail('/tenant/_/', FULL)).toEqual(breadcrumbTrail('/tenant/abc123/', FULL));
    expect(breadcrumbTrail('/tenant/abc123/', FULL, 'GORE Ayacucho')).toEqual([{ label: 'Entidades', to: '/tenant' }, { label: 'GORE Ayacucho' }]);
  });

  it('keeps home and unknown pages to a single crumb', () => {
    expect(breadcrumbTrail('/', FULL)).toEqual([{ label: 'Inicio' }]);
    expect(breadcrumbTrail('/nope', FULL)).toEqual([{ label: 'No encontrado' }]);
  });
});

describe('visibleSections', () => {
  const titles = (access: NavAccess): string[] => visibleSections(access).map((s) => s.title);

  it('drops the "Firma" section in a build without the agent', () => {
    expect(titles(WEB)).toEqual(['Administración', 'Consola']);
  });

  it('keeps every section on desktop with the API', () => {
    expect(titles(FULL)).toEqual(['Administración', 'Firma', 'Consola']);
  });

  it('shows only the agent and settings on desktop without the API', () => {
    expect(titles(AGENT_ONLY)).toEqual(['Firma', 'Consola']);
  });
});

describe('Sistemas (kept for old links)', () => {
  it('is not in the sidebar', () => {
    expect(NAV_SECTIONS.flatMap((s) => s.items).map((i) => i.to)).not.toContain('/system');
  });

  it('still names /system/<slug> in the breadcrumb', () => {
    expect(breadcrumbTrail('/system/abc123/', FULL, 'SGD (dev)')).toEqual([{ label: 'Entidades', to: '/tenant' }, { label: 'SGD (dev)' }]);
    expect(currentNavLabel('/system', AGENT_ONLY)).toBe('No encontrado');
  });
});

describe('NAV_SECTIONS', () => {
  it('keeps the home page out of the groups', () => {
    expect(NAV_SECTIONS.flatMap((s) => s.items)).not.toContainEqual(HOME_ITEM);
  });
});
