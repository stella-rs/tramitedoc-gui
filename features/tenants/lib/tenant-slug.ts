import { isSlug } from '@/features/systems/lib/slug';
import type { Tenant } from '../types';

// The real slug in /tenant/<slug>/: the exported page is the '_' placeholder (nginx and Tauri map every slug to it)
export const tenantSlugFromPath = (pathname: string): string => {
  const match = /^\/tenant\/([^/]+)\/?$/.exec(pathname);
  return match ? decodeURIComponent(match[1]) : '';
};

// Detail URL /tenant/<slug>; null without a valid slug (an API older than the console)
export const tenantPath = (tenant: Pick<Tenant, 'slug'>): string | null => (tenant.slug && isSlug(tenant.slug) ? `/tenant/${tenant.slug}` : null);

// The entity a /tenant/<ref> URL names: by slug, or by id for an old link
export const findTenant = (tenants: Tenant[], ref: string): Tenant | undefined => (ref ? tenants.find((t) => t.slug === ref || t.id === ref) : undefined);
