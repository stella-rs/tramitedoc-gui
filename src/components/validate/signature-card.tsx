import { ShieldCheck, ShieldX, ShieldQuestion } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ValidatedSignature } from "@/hooks/agent-websocket";

function formatPdfDate(raw: string): string {
  // Formato PDF: D:YYYYMMDDHHmmss(+/-HH'mm') — ya sin el prefijo "D:" (el
  // agente lo recorta), pero conserva el resto tal cual.
  const m = raw.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);
  if (!m) return raw || "—";
  const [, year, month, day, hour, minute] = m;
  return `${day}/${month}/${year} ${hour}:${minute}`;
}

export function SignatureCard({ sig }: { sig: ValidatedSignature }) {
  const Icon = sig.valid ? ShieldCheck : sig.trust_chain_verified === false && sig.structural_valid ? ShieldQuestion : ShieldX;
  const tone = sig.valid ? "text-success bg-success/10" : "text-destructive bg-destructive/10";

  return (
    <div className="flex flex-col gap-2 rounded-lg border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className={`rounded-full p-2 shrink-0 ${tone}`}>
            <Icon size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold truncate">{sig.name || "Firmante desconocido"}</p>
            {sig.dni && <p className="text-xs text-muted-foreground">DNI: {sig.dni}</p>}
          </div>
        </div>
        <Badge variant={sig.valid ? "default" : "destructive"} className="shrink-0">
          {sig.valid ? "Válida" : "Inválida"}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground pl-11">
        <span>Fecha: {formatPdfDate(sig.date)}</span>
        <span>{sig.is_visto_bueno ? "Tipo: Visto Bueno" : "Tipo: Firma"}</span>
        {sig.reason && <span className="col-span-2 truncate">Motivo: {sig.reason}</span>}
        {sig.location && <span className="col-span-2 truncate">Lugar: {sig.location}</span>}
        {!sig.valid && sig.error && (
          <span className="col-span-2 text-destructive">{sig.error}</span>
        )}
        {sig.valid && !sig.trust_chain_verified && (
          <span className="col-span-2 text-warning">
            Documento íntegro, pero no se pudo verificar la cadena de confianza del certificado.
          </span>
        )}
      </div>
    </div>
  );
}
