import { describe, expect, it } from 'vitest';
import type { Tenant } from '../types';
import { findTenant, tenantPath, tenantSlugFromPath } from './tenant-slug';

const tenant = { id: 'uuid-1', slug: 'abcdefghij12345678', name: 'GORE' } as Tenant;

describe('tenant slug', () => {
  it('reads the slug from /tenant/<slug>/', () => {
    expect(tenantSlugFromPath('/tenant/abcdefghij12345678/')).toBe('abcdefghij12345678');
    expect(tenantSlugFromPath('/tenant/_')).toBe('_');
    expect(tenantSlugFromPath('/tenant/')).toBe('');
    expect(tenantSlugFromPath('/system/abcdefghij12345678/')).toBe('');
  });

  it('builds the detail URL only for a valid slug', () => {
    expect(tenantPath(tenant)).toBe('/tenant/abcdefghij12345678');
    expect(tenantPath({ slug: '' })).toBeNull();
    expect(tenantPath({ slug: 'NOPE' })).toBeNull();
  });

  it('finds the entity by slug or id', () => {
    expect(findTenant([tenant], 'abcdefghij12345678')).toBe(tenant);
    expect(findTenant([tenant], 'uuid-1')).toBe(tenant);
    expect(findTenant([tenant], '')).toBeUndefined();
  });
});
