import type { ProfileInput } from "@/api";
import { isDefaultPosition, toFirmaPeruPosition, type Size } from "./stamp-math";

export interface FirmaPeruRow {
  param: string;
  field: string;
  value: string;
  note?: string;
}

function stampPage(p: ProfileInput, pageCount: number): { value: string; note?: string } {
  switch (p.page_mode) {
    case "first":
      return { value: "1" };
    case "last":
      return pageCount > 0 ? { value: String(pageCount) } : { value: "(última)", note: "Firma Perú pide el número; Tramitedoc resuelve la última página al firmar." };
    case "list":
      return {
        value: String(p.pages[0] ?? ""),
        note: p.pages.length > 1 ? "Firma Perú estampa una sola página; Tramitedoc firma cada página de la lista." : undefined,
      };
    default:
      return { value: "—", note: "Sin equivalente: Tramitedoc firma todas las páginas (una firma PAdES por página)." };
  }
}

/** Equivalencia de un perfil con el `param` del agente automatizado de Firma Perú (PAdES). */
export function firmaPeruRows(p: ProfileInput, page: Size, pageCount: number): FirmaPeruRow[] {
  const f = { x: p.stamp_x, y: p.stamp_y };
  const pos = isDefaultPosition(f) ? null : toFirmaPeruPosition(f, page);
  const sp = stampPage(p, pageCount);
  const posNote = pos ? `En puntos sobre ${page.w.toFixed(0)}×${page.h.toFixed(0)} pt, origen arriba a la izquierda (supuesto).` : "0,0 = posición por defecto del motor.";
  return [
    { param: "signatureFormat", field: "—", value: "PAdES", note: "Tramitedoc solo firma PDF (PAdES)." },
    { param: "signatureLevel", field: "signature_level", value: p.signature_level },
    { param: "webTsa", field: "tsa_url", value: p.signature_level === "B" ? '""' : p.tsa_url || "(vacío)" },
    { param: "signatureReason", field: "reason", value: p.reason || "(vacío)" },
    { param: "role", field: "cargo", value: p.cargo || "(vacío)" },
    { param: "imageToStamp", field: "logo_url", value: p.logo_url || "(logo del agente)" },
    { param: "stampPage", field: "page_mode / pages", value: sp.value, note: sp.note },
    { param: "positionx", field: "stamp_x", value: pos ? String(pos.positionx) : "—", note: posNote },
    { param: "positiony", field: "stamp_y", value: pos ? String(pos.positiony) : "—" },
  ];
}

export const UNSUPPORTED_PARAMS: { param: string; note: string }[] = [
  { param: "signatureLevel = LTA", note: "El motor llega hasta PAdES-B-LT." },
  { param: "signatureStyle", note: "El sello siempre es visible con el diseño de Tramitedoc (firma o V°B°)." },
  { param: "stampTextSize", note: "Tamaño de texto fijo en el sello." },
  { param: "stampWordWrap", note: "El ajuste de línea lo calcula el motor." },
  { param: "certificationSignature", note: "No se generan firmas de certificación (DocMDP)." },
];
