'use client';

import { usePathname } from 'next/navigation';
import { slugFromPath } from '../lib/slug';

// Slug of /system/<slug>/ from the URL (the exported page is the '_' placeholder)
export const useSystemSlug = (): string => slugFromPath(usePathname());
