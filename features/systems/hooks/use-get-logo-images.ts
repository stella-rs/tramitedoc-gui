'use client';

import { useEffect, useRef, useState } from 'react';
import { getLogoAction } from '../actions/get-logo';
import { logoImageKey, logoSrc } from '../lib/logos';
import type { LogoImageState, SystemLogo } from '../types';

// Each uploaded logo's PNG, fetched once per version (kind + sha256); a key not in the map yet is loading
export const useGetLogoImages = (id: string, logos: SystemLogo[]): Record<string, LogoImageState> => {
  const [images, setImages] = useState<Record<string, LogoImageState>>({});
  const requested = useRef(new Set<string>());
  const wanted = logos.map((l) => `${l.kind}|${logoImageKey(l)}`).join(',');

  useEffect(() => {
    for (const entry of wanted ? wanted.split(',') : []) {
      const [kind, key] = entry.split('|') as [SystemLogo['kind'], string];
      if (requested.current.has(`${id}/${key}`)) continue;
      requested.current.add(`${id}/${key}`);
      void getLogoAction(id, kind).then((result): void => {
        const image: LogoImageState = result.ok ? { status: 'ready', src: logoSrc(result.data.png_base64) } : { status: 'failed', error: result.message };
        // A failed load can be retried on the next reload
        if (!result.ok) requested.current.delete(`${id}/${key}`);
        setImages((cur) => ({ ...cur, [key]: image }));
      });
    }
  }, [id, wanted]);

  return images;
};
