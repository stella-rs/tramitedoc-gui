import { useState } from "react";
import { ShieldCheck, RefreshCcw, Loader2, AlertCircle, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Certificate } from "@/hooks/agent-websocket";

interface CertificateItemProps {
  cert: Certificate;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

function CertificateItem({ cert, isSelected, onSelect }: CertificateItemProps) {
  const isExpired = !cert.is_valid || new Date(cert.not_after) < new Date();

  return (
    <div
      onClick={() => !isExpired && onSelect(cert.id)}
      title={isExpired ? "Certificado vencido — no disponible para firmar" : cert.common_name}
      className={cn(
        "flex flex-col p-3 border rounded-lg transition-all w-full min-w-0",
        isExpired
          ? "cursor-not-allowed opacity-50 bg-muted/30 border-border"
          : isSelected
            ? "cursor-pointer border-brand bg-brand-soft ring-1 ring-brand"
            : "cursor-pointer bg-card hover:border-brand/50"
      )}
    >
      <div className="flex items-center justify-between mb-1 gap-2 min-w-0">
        <span className="text-sm font-bold truncate flex-1 min-w-0" title={cert.common_name}>
          {cert.common_name}
        </span>
        <Badge variant={isExpired ? "destructive" : "default"} className="text-[10px] h-4 px-1 shrink-0">
          {isExpired ? "Vencido" : "Válido"}
        </Badge>
      </div>
      <div className="flex flex-col text-[11px] text-muted-foreground min-w-0">
        <span className="truncate w-full" title={cert.issuer}>{cert.issuer}</span>
        <div className="flex justify-between mt-1 gap-2">
          <span className="shrink-0">DNI: {cert.dni}</span>
          <span className={cn("truncate", isExpired && "text-destructive font-medium")}>
            Vence: {new Date(cert.not_after).toLocaleDateString()}
          </span>
        </div>
      </div>
    </div>
  );
}

interface CertificateListProps {
  certificates: Certificate[];
  selectedCertId: string;
  onSelectCert: (id: string) => void;
  isListing: boolean;
  error: { message: string; code?: string } | null;
  onRefresh: () => void;
  tall?: boolean;
}

export function CertificateList({
  certificates,
  selectedCertId,
  onSelectCert,
  isListing,
  error,
  onRefresh,
  tall,
}: CertificateListProps) {
  const [search, setSearch] = useState("");

  const filtered = certificates.filter(
    (c) => c.common_name.toLowerCase().includes(search.toLowerCase()) || c.dni.includes(search)
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold flex items-center gap-2">
          <ShieldCheck size={16} className="text-brand" />
          Certificado Digital
        </label>
        <Button variant="ghost" size="sm" onClick={onRefresh} disabled={isListing} className="h-8 text-xs gap-1.5">
          <RefreshCcw size={12} className={cn(isListing && "animate-spin")} />
          Actualizar
        </Button>
      </div>

      {certificates.length > 5 && (
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar por nombre o DNI..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex h-8 w-full rounded-md border border-input bg-transparent pl-8 pr-3 py-1 text-xs ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div>
      )}

      {isListing ? (
        <div className="flex flex-col items-center justify-center p-8 border rounded-lg bg-muted/30 space-y-2">
          <Loader2 size={24} className="animate-spin text-muted-foreground" />
          <span className="text-xs text-muted-foreground font-medium">Buscando certificados...</span>
        </div>
      ) : error ? (
        <div className="p-4 border border-destructive/20 bg-destructive/10 rounded-lg space-y-3 text-center">
          <div className="flex flex-col items-center gap-2 text-destructive">
            <AlertCircle size={24} />
            <p className="text-xs font-semibold leading-tight">{error.message}</p>
          </div>
          <Button size="sm" variant="outline" className="w-full h-8 text-destructive border-destructive/20 hover:bg-destructive/10 text-xs" onClick={onRefresh}>
            Volver a probar
          </Button>
        </div>
      ) : certificates.length === 0 ? (
        <div className="p-8 border border-dashed rounded-lg text-center space-y-3">
          <p className="text-xs text-muted-foreground">No se encontraron certificados disponibles en tu equipo.</p>
          <Button size="sm" variant="outline" className="h-8 text-xs" onClick={onRefresh}>
            Buscar de nuevo
          </Button>
        </div>
      ) : (
        <div className={cn("grid gap-2 overflow-y-auto pr-1", tall ? "max-h-[320px]" : "max-h-[180px]")}>
          {filtered.length > 0 ? (
            filtered.map((cert) => (
              <CertificateItem key={cert.id} cert={cert} isSelected={selectedCertId === cert.id} onSelect={onSelectCert} />
            ))
          ) : (
            <p className="text-center text-xs text-muted-foreground py-4">No hay resultados para {search}</p>
          )}
        </div>
      )}
    </div>
  );
}
