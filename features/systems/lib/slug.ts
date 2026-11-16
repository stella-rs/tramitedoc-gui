import type { ApiKey } from '../types';

// Placeholder segment the static export prerenders for /system/[slug] (nginx and Tauri map every real slug to it)
export const SLUG_PLACEHOLDER = '_';

// The real slug in /system/<slug>/: the page params only ever hold the placeholder, so read it from the URL
export const slugFromPath = (pathname: string): string => {
  const match = /^\/system\/([^/]+)\/?$/.exec(pathname);
  return match ? decodeURIComponent(match[1]) : '';
};

// A system's public identifier: 18 chars of [a-z0-9], as the API generates it
export const isSlug = (value: string): boolean => /^[a-z0-9]{18}$/.test(value);

// Detail URL /system/<slug>; null when the API didn't send a slug (an API older than the console)
export const systemPath = (key: Pick<ApiKey, 'slug'>): string | null => (key.slug && isSlug(key.slug) ? `/system/${key.slug}` : null);

// Shown when the API has no per-system logo routes yet (GET /api/admin/keys/<id>/logos answers 404)
export const OUTDATED_LOGOS_MESSAGE = 'Esta versión de tramitedoc-api aún no gestiona logos por sistema. Actualiza y reinicia la API (incluye la migración 0007_system_logos) para subir los logos.';

// Shown when the API answers without the 2.x console fields: it must be restarted/updated
export const OUTDATED_API_MESSAGE = 'La API no está actualizada: no envía el identificador (slug) de los sistemas ni las pruebas de firma. Reinicia o actualiza tramitedoc-api.';
