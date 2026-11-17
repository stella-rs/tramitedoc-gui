import { Building2, ClipboardList, FileCheck, FileSearch, Home, KeyRound, Settings, ShieldCheck, Stamp } from 'lucide-react';
import type { Breadcrumb, NavItem, NavSection } from './types';

// Home stands alone, outside the groups
export const HOME_ITEM: NavItem = { to: '/', label: 'Inicio', icon: Home, admin: true };

export const NAV_SECTIONS: NavSection[] = [
  {
    title: 'Administración',
    items: [
      { to: '/tenant', label: 'Entidades', icon: Building2, admin: true },
      { to: '/system', label: 'Sistemas', icon: KeyRound, admin: true },
      { to: '/profile', label: 'Perfiles de firma', icon: Stamp, admin: true },
      { to: '/certificate', label: 'Certificados', icon: ShieldCheck, admin: true },
      { to: '/audit', label: 'Auditoría', icon: ClipboardList, admin: true },
    ],
  },
  {
    title: 'Agente local',
    items: [
      { to: '/sign', label: 'Firmar', icon: FileCheck, admin: false },
      { to: '/validate', label: 'Validar', icon: FileSearch, admin: false },
    ],
  },
  {
    title: 'Consola',
    items: [{ to: '/settings', label: 'Ajustes', icon: Settings, admin: false }],
  },
];

// trailingSlash: true serves /system/ — compare without the trailing slash
export const normalizePath = (pathname: string): string => (pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname);

export const visibleSections = (adminEnabled: boolean): NavSection[] => NAV_SECTIONS.map((s) => ({ ...s, items: s.items.filter((i) => adminEnabled || !i.admin) })).filter((s) => s.items.length > 0);

export const currentNavItem = (pathname: string, adminEnabled: boolean): NavItem | undefined => {
  const path = normalizePath(pathname);
  if (adminEnabled && path === HOME_ITEM.to) return HOME_ITEM;
  return visibleSections(adminEnabled)
    .flatMap((s) => s.items)
    .find((i) => path === i.to || path.startsWith(`${i.to}/`));
};

// Label of the current page for the header breadcrumb
export const currentNavLabel = (pathname: string, adminEnabled: boolean): string => currentNavItem(pathname, adminEnabled)?.label ?? 'No encontrado';

// Header trail: the section, plus the sub-page (`detail` or the raw path segment) under it
export const breadcrumbTrail = (pathname: string, adminEnabled: boolean, detail?: string | null): Breadcrumb[] => {
  const item = currentNavItem(pathname, adminEnabled);
  if (!item) return [{ label: 'No encontrado' }];
  const rest = normalizePath(pathname)
    .slice(item.to.length)
    .replace(/^\/+|\/+$/g, '');
  if (item === HOME_ITEM || !rest) return [{ label: item.label }];
  return [{ label: item.label, to: item.to }, { label: detail || decodeURIComponent(rest.split('/')[0]) }];
};
