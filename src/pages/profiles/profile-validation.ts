import type { PageMode, ProfileInput, SignatureLevel } from "@/api";

export const SIGNATURE_LEVELS: SignatureLevel[] = ["B", "T", "LT"];
export const PAGE_MODES: PageMode[] = ["first", "last", "all", "list"];

export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>;

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** "1, 3-5" → [1, 3, 4, 5] (ordenado, sin repetidos). Lanza si hay algo inválido. */
export function parsePages(text: string): number[] {
  const pages = new Set<number>();
  for (const part of text.split(/[,;\s]+/).filter(Boolean)) {
    const range = part.match(/^(\d+)-(\d+)$/);
    if (range) {
      const [from, to] = [Number(range[1]), Number(range[2])];
      if (from < 1 || to < from || to - from > 10000) throw new Error(`Rango inválido: ${part}`);
      for (let n = from; n <= to; n++) pages.add(n);
    } else if (/^\d+$/.test(part) && Number(part) >= 1) {
      pages.add(Number(part));
    } else {
      throw new Error(`Página inválida: ${part}`);
    }
  }
  return [...pages].sort((a, b) => a - b);
}

export function formatPages(pages: number[]): string {
  return pages.join(", ");
}

/** Mismas reglas que tramitedoc-api (validate_profile), en el cliente. */
export function validateProfile(p: ProfileInput): ProfileErrors {
  const errors: ProfileErrors = {};
  if (!p.name.trim()) errors.name = "El nombre es obligatorio.";

  const level = p.signature_level.trim().toUpperCase();
  if (level === "LTA") {
    errors.signature_level = "LTA no está soportado; el nivel de largo plazo disponible es LT (PAdES-B-LT).";
  } else if (!SIGNATURE_LEVELS.includes(level as SignatureLevel)) {
    errors.signature_level = "Debe ser B, T o LT.";
  }

  const tsa = p.tsa_url.trim();
  if (tsa && !isHttpUrl(tsa)) errors.tsa_url = "Debe ser una URL http(s).";
  else if (!tsa && (level === "T" || level === "LT")) errors.tsa_url = `El nivel ${level} requiere la URL de una TSA.`;

  if (!PAGE_MODES.includes(p.page_mode)) errors.page_mode = "Debe ser first, last, all o list.";
  if (p.pages.some((n) => !Number.isInteger(n) || n < 1)) errors.pages = "Las páginas deben ser enteros ≥ 1.";
  else if (p.page_mode === "list" && p.pages.length === 0) errors.pages = "Indica al menos una página.";

  if (!(p.stamp_x >= 0 && p.stamp_x <= 1)) errors.stamp_x = "Debe estar entre 0 y 1.";
  if (!(p.stamp_y >= 0 && p.stamp_y <= 1)) errors.stamp_y = "Debe estar entre 0 y 1.";

  const logo = p.logo_url.trim();
  if (logo && !isHttpUrl(logo)) errors.logo_url = "Debe ser una URL http(s).";
  return errors;
}

/** Limpia el formulario antes de enviarlo a la API. */
export function normalizeProfile(p: ProfileInput): ProfileInput {
  return {
    ...p,
    name: p.name.trim(),
    signature_level: p.signature_level.trim().toUpperCase() as SignatureLevel,
    tsa_url: p.signature_level === "B" ? "" : p.tsa_url.trim(),
    reason: p.reason.trim(),
    cargo: p.cargo.trim(),
    lugar: p.lugar.trim(),
    pages: p.page_mode === "list" ? [...new Set(p.pages)].sort((a, b) => a - b) : [],
    logo_url: p.logo_url.trim(),
  };
}

export function emptyProfile(keyId: string | null): ProfileInput {
  return {
    key_id: keyId,
    name: "",
    signature_level: "B",
    tsa_url: "",
    reason: "Soy el autor del documento",
    cargo: "",
    lugar: "Ayacucho, Peru",
    page_mode: "first",
    pages: [],
    stamp_x: 0,
    stamp_y: 0,
    visto_bueno: false,
    logo_url: "",
  };
}
