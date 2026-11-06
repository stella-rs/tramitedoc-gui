import { Info } from "lucide-react";
import type { ProfileInput } from "@/api";
import { UNSUPPORTED_PARAMS, firmaPeruRows } from "./firma-peru";
import type { Size } from "./stamp-math";

interface FirmaPeruPanelProps {
  profile: ProfileInput;
  page: Size;
  pageCount: number;
}

/** Ayuda para migrar integraciones del agente automatizado de Firma Perú. */
export function FirmaPeruPanel({ profile, page, pageCount }: FirmaPeruPanelProps) {
  const rows = firmaPeruRows(profile, page, pageCount);
  return (
    <div className="space-y-3 rounded-lg border bg-muted/20 p-4">
      <div className="flex items-center gap-2 text-sm font-bold">
        <Info size={15} className="text-primary" /> Equivalencia con Firma Perú
      </div>
      <p className="text-[11px] text-muted-foreground">
        Parámetros del <code>param</code> del agente automatizado de Firma Perú y el campo del perfil que los reemplaza.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-[11px]">
          <thead className="text-left text-muted-foreground">
            <tr>
              <th className="py-1 pr-2 font-semibold">Firma Perú</th>
              <th className="py-1 pr-2 font-semibold">Perfil</th>
              <th className="py-1 font-semibold">Valor</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.param} className="border-t align-top">
                <td className="py-1.5 pr-2 font-mono">{r.param}</td>
                <td className="py-1.5 pr-2 font-mono text-muted-foreground">{r.field}</td>
                <td className="py-1.5">
                  <span className="font-mono break-all">{r.value}</span>
                  {r.note && <span className="block text-muted-foreground">{r.note}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-1">
        <p className="text-[11px] font-semibold">No soportados</p>
        <ul className="space-y-0.5 text-[11px] text-muted-foreground">
          {UNSUPPORTED_PARAMS.map((u) => (
            <li key={u.param}>
              <code className="text-foreground">{u.param}</code>: {u.note}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
