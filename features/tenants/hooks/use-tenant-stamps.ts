'use client';

import { useMemo, useState } from 'react';
import { STAMP_STYLES } from '@/features/profiles/lib/stamp-style';
import { useGetLogoImages } from '@/features/systems/hooks/use-get-logo-images';
import { logoImageKey } from '@/features/systems/lib/logos';
import { useRefreshOnFocus } from '@/hooks/use-refresh-on-focus';
import { typeStampRows } from '../lib/doc-type-stamps';
import type { TenantStampsProps, UseTenantStampsResult } from '../types';
import { useGetDocTypeStamps } from './use-get-doc-type-stamps';

// Sellos tab: the positions of each document type of the SGD catalog, the logos they are drawn with and the open dialog
export const useTenantStamps = ({ tenant, types, logos }: Pick<TenantStampsProps, 'tenant' | 'types' | 'logos'>): UseTenantStampsResult => {
  const query = useGetDocTypeStamps(tenant.id);
  const [dialog, setDialog] = useState<UseTenantStampsResult['dialog']>(null);

  useRefreshOnFocus(query.reload, !dialog);

  const rows = useMemo(() => typeStampRows(query.data?.stamps ?? [], types.data?.types ?? []), [query.data, types.data]);
  const own = useMemo(() => (logos.data?.logos ?? []).filter((l) => l.kind !== 'membrete'), [logos.data]);
  const images = useGetLogoImages({ type: 'tenant', id: tenant.id }, own);
  const stampLogos = useMemo(() => {
    const out: UseTenantStampsResult['logos'] = {};
    for (const style of STAMP_STYLES) {
      const logo = own.find((l) => l.kind === style);
      const image = logo && images[logoImageKey(logo)];
      if (logo && image?.status === 'ready') out[style] = { src: image.src, size: { w: logo.width, h: logo.height } };
    }
    return out;
  }, [own, images]);
  const outdated = query.error?.status === 404;

  return {
    outdated,
    loading: (query.loading && !query.data) || (types.loading && !types.data),
    error: outdated ? null : query.error,
    rows,
    emptyCatalog: !!types.data && types.data.types.length === 0,
    logos: stampLogos,
    dialog,
    open: (row, style): void => setDialog({ row, style }),
    closeDialog: (): void => setDialog(null),
    reload: query.reload,
  };
};
