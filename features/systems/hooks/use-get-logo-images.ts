'use client';

import { useEffect, useRef, useState } from 'react';
import { getTenantLogoAction } from '@/features/tenants/actions/get-tenant-logo';
import { getLogoAction } from '../actions/get-logo';
import { logoImageKey, logoSrc } from '../lib/logos';
import type { LogoImageState, LogoOwner, SystemLogo } from '../types';

// Each logo's PNG from its owner (a system or an entity), fetched once per version (kind + sha256); a key not in the map yet is loading
export const useGetLogoImages = (owner: LogoOwner | null, logos: SystemLogo[]): Record<string, LogoImageState> => {
  const [images, setImages] = useState<Record<string, LogoImageState>>({});
  const requested = useRef(new Set<string>());
  const wanted = logos.map((l) => `${l.kind}|${logoImageKey(l)}`).join(',');
  const type = owner?.type;
  const id = owner?.id;

  useEffect(() => {
    if (!type || !id) return;
    for (const entry of wanted ? wanted.split(',') : []) {
      const [kind, key] = entry.split('|') as [SystemLogo['kind'], string];
      const cacheKey = `${type}/${id}/${key}`;
      if (requested.current.has(cacheKey)) continue;
      requested.current.add(cacheKey);
      const load = type === 'tenant' ? getTenantLogoAction(id, kind) : getLogoAction(id, kind);
      void load.then((result): void => {
        const image: LogoImageState = result.ok ? { status: 'ready', src: logoSrc(result.data.png_base64) } : { status: 'failed', error: result.message };
        // A failed load can be retried on the next reload
        if (!result.ok) requested.current.delete(cacheKey);
        setImages((cur) => ({ ...cur, [key]: image }));
      });
    }
  }, [type, id, wanted]);

  return images;
};
