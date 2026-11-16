import type { ApiKey } from "@/api";

/** A system's public identifier: 18 chars of [a-z0-9], as the API generates it. */
export function isSlug(value: string): boolean {
  return /^[a-z0-9]{18}$/.test(value);
}

/** Detail URL `/system/<slug>`; null when the API didn't send a slug (an API older than the console). */
export function systemPath(k: Pick<ApiKey, "slug">): string | null {
  return k.slug && isSlug(k.slug) ? `/system/${k.slug}` : null;
}

/** Shown when the API answers without the 2.x console fields: it must be restarted/updated. */
export const OUTDATED_API_MESSAGE =
  "La API no está actualizada: no envía el identificador (slug) de los sistemas ni las pruebas de firma. Reinicia o actualiza tramitedoc-api.";
