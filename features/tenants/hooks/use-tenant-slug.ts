'use client';

import { usePathname } from 'next/navigation';
import { tenantSlugFromPath } from '../lib/tenant-slug';

// Slug of /tenant/<slug>/ from the URL (the exported page is the '_' placeholder)
export const useTenantSlug = (): string => tenantSlugFromPath(usePathname());
