import { Building2, ClipboardList, FileCheck, FileSearch, Home, KeyRound, Settings, ShieldCheck, Stamp } from 'lucide-react';
import { ADMIN_ENABLED, AGENT_ENABLED } from '@/lib/env';
import type { Breadcrumb, NavAccess, NavItem, NavSection } from './types';

// Home stands alone, outside the groups
export const HOME_ITEM: NavItem = { to: '/', label: 'Inicio', icon: Home, admin: true, agent: false };

export const NAV_SECTIONS: NavSection[] = [
  {
    title: 'Administración',
    items: [
      { to: '/tenant', label: 'Entidades', icon: Building2, admin: true, agent: false },
      { to: '/profile', label: 'Perfiles de firma', icon: Stamp, admin: true, agent: false },
      { to: '/certificate', label: 'Certificados', icon: ShieldCheck, admin: true, agent: false },
      { to: '/audit', label: 'Auditoría', icon: ClipboardList, admin: true, agent: false },
    ],
  },
  {
    title: 'Firma',
    items: [
      { to: '/sign', label: 'Firmar', icon: FileCheck, admin: false, agent: true },
      { to: '/validate', label: 'Validar', icon: FileSearch, admin: false, agent: true },
    ],
  },
  {
    title: 'Consola',
    items: [{ to: '/settings', label: 'Ajustes', icon: Settings, admin: false, agent: false }],
  },
];

// Pages kept for old links but not in the sidebar: only the breadcrumb names them
const COMPAT_ITEMS: NavItem[] = [{ to: '/system', linkTo: '/tenant', label: 'Entidades', icon: KeyRound, admin: true, agent: false }];

// trailingSlash: true serves /tenant/ — compare without the trailing slash
export const normalizePath = (pathname: string): string => (pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname);

// What this build offers: admin pages (API + login) and the local agent pages (desktop only)
export const BUILD_NAV_ACCESS: NavAccess = { admin: ADMIN_ENABLED, agent: AGENT_ENABLED };

// An item is shown when the build has what it needs
const allowed = (item: NavItem, access: NavAccess): boolean => (access.admin || !item.admin) && (access.agent || !item.agent);

export const visibleSections = (access: NavAccess): NavSection[] => NAV_SECTIONS.map((s) => ({ ...s, items: s.items.filter((i) => allowed(i, access)) })).filter((s) => s.items.length > 0);

export const currentNavItem = (pathname: string, access: NavAccess): NavItem | undefined => {
  const path = normalizePath(pathname);
  if (access.admin && path === HOME_ITEM.to) return HOME_ITEM;
  return [...visibleSections(access).flatMap((s) => s.items), ...COMPAT_ITEMS.filter((i) => access.admin || !i.admin)].find((i) => path === i.to || path.startsWith(`${i.to}/`));
};

// Label of the current page for the header breadcrumb
export const currentNavLabel = (pathname: string, access: NavAccess): string => currentNavItem(pathname, access)?.label ?? 'No encontrado';

// Header trail: the section, plus the sub-page under it: its `detail` (e.g. the entity's name), '…' until it loads.
// Never the raw segment: the static export prerenders /tenant/_/ and the browser hydrates /tenant/<slug>/, so text
// from the URL would differ between both renders (React #418).
export const breadcrumbTrail = (pathname: string, access: NavAccess, detail?: string | null): Breadcrumb[] => {
  const item = currentNavItem(pathname, access);
  if (!item) return [{ label: 'No encontrado' }];
  const rest = normalizePath(pathname)
    .slice(item.to.length)
    .replace(/^\/+|\/+$/g, '');
  if (item === HOME_ITEM || !rest) return [{ label: item.label }];
  return [{ label: item.label, to: item.linkTo ?? item.to }, { label: detail || '…' }];
};
