import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Settings2, ListFilter, MapPin, CheckCircle2 } from "lucide-react";

interface AdvancedOptionsProps {
  pdfPageCount: number;
  pageMode: "all" | "first" | "last" | "list";
  onPageModeChange: (mode: "all" | "first" | "last" | "list") => void;
  selectedPages: number[];
  onTogglePage: (page: number) => void;
  stampPos: { x: number; y: number };
  onClearStamp: () => void;
  isPickingPos: boolean;
  onTogglePickingPos: () => void;
  isRestricted?: boolean;
}

const PAGE_MODES = [
  { id: "all", label: "Todas" },
  { id: "first", label: "Primera" },
  { id: "last", label: "Última" },
  { id: "list", label: "Selección" },
] as const;

export function AdvancedOptions({
  pdfPageCount,
  pageMode,
  onPageModeChange,
  selectedPages,
  onTogglePage,
  stampPos,
  onClearStamp,
  isPickingPos,
  onTogglePickingPos,
  isRestricted = false,
}: AdvancedOptionsProps) {
  return (
    <div className="space-y-4 p-4 border rounded-lg bg-primary/5 border-primary/10 shrink-0">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-primary flex items-center gap-1.5">
          <Settings2 size={14} /> Configuración de Firma
        </span>
        <Badge className="text-[9px] font-mono h-4 px-1.5">Doc. de {pdfPageCount} pág.</Badge>
      </div>

      <div className="space-y-2">
        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <ListFilter size={12} /> Hojas a Firmar
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {PAGE_MODES.map((mode) => {
            const isDisabled = isRestricted && mode.id !== "first";
            return (
              <button
                key={mode.id}
                onClick={() => !isDisabled && onPageModeChange(mode.id)}
                disabled={isDisabled}
                title={isDisabled ? "Solo disponible en modo primera hoja para este documento" : undefined}
                className={cn(
                  "px-2 py-1.5 text-[10px] font-bold border rounded-md transition-all",
                  pageMode === mode.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border hover:bg-accent",
                  isDisabled && "opacity-40 cursor-not-allowed bg-muted"
                )}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        {pageMode === "list" && pdfPageCount > 0 && (
          <div className="mt-2 space-y-2">
            <p className="text-[9px] text-muted-foreground">Selecciona las hojas a firmar:</p>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: pdfPageCount }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => onTogglePage(page)}
                  className={cn(
                    "w-7 h-7 text-[10px] font-bold border rounded transition-all",
                    selectedPages.includes(page)
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-background text-muted-foreground border-border hover:bg-accent"
                  )}
                >
                  {page}
                </button>
              ))}
            </div>
            {selectedPages.length > 0 && (
              <p className="text-[9px] text-primary font-medium">
                {selectedPages.length} hoja{selectedPages.length > 1 ? "s" : ""} seleccionada
                {selectedPages.length > 1 ? "s" : ""}: {selectedPages.join(", ")}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="space-y-2 pt-1 border-t border-primary/10">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            Ubicación de Firma
          </label>
          {stampPos.x > 0 && (
            <Badge className="text-[9px] font-mono h-4 bg-background border-primary/20 text-primary px-1">
              ({(stampPos.x * 100).toFixed(1)}%, {(stampPos.y * 100).toFixed(1)}%)
            </Badge>
          )}
        </div>

        <Button
          variant={isPickingPos ? "default" : "outline"}
          size="sm"
          className={cn("w-full h-8 text-xs gap-2", isPickingPos && "animate-pulse")}
          onClick={onTogglePickingPos}
          disabled={isRestricted}
          title={isRestricted ? "Ubicación predefinida para este documento" : undefined}
        >
          <MapPin size={14} />
          {isPickingPos ? "Haz clic sobre el PDF..." : "Elegir ubicación en el PDF"}
        </Button>

        {stampPos.x > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 p-2 bg-background border rounded text-[10px] text-muted-foreground">
              <CheckCircle2 size={12} className="text-green-500" />
              <span>Posición fijada — se aplicará en las hojas seleccionadas</span>
              <button onClick={onClearStamp} className="ml-auto text-primary hover:underline shrink-0">
                Limpiar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
