import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ApiFailure } from '@/lib/api/types';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  // Needs the API and the admin login
  admin: boolean;
  // Needs the local agent (desktop builds only)
  agent: boolean;
  // Breadcrumb link when it differs from `to` (pages kept only for old links)
  linkTo?: string;
}

// What the build offers, deciding which items show
export interface NavAccess {
  admin: boolean;
  agent: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export interface Breadcrumb {
  label: string;
  // Section link; absent on the current page
  to?: string;
}

export interface BreadcrumbContextValue {
  detail: string | null;
  setDetail: (detail: string | null) => void;
}

export interface BreadcrumbProviderProps {
  children: ReactNode;
}

export interface SidebarProps {
  onNavigate?: () => void;
}

export interface NavItemLinkProps {
  item: NavItem;
  nested?: boolean;
  onNavigate?: () => void;
}

export interface AppShellProps {
  children: ReactNode;
}

export interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}

export interface ApiErrorAlertProps {
  // A failed action (ActionResult ok:false), a plain message, or nothing
  error: ApiFailure | string | null | undefined;
  className?: string;
}

export interface PDFViewerProps {
  fileData: Uint8Array | null;
  className?: string;
  isPickingPosition?: boolean;
  onPositionSelected?: (x: number, y: number) => void;
  onPagesLoaded?: (count: number) => void;
  stampSize?: { w: number; h: number };
}
