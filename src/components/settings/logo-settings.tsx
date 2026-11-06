import { useEffect } from "react";
import { ImageIcon, RotateCcw, Upload, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLogos, type LogoKind } from "@/hooks/use-logos";
import { pickFile } from "@/lib/pick-pdf";

interface LogoCardProps {
  kind: LogoKind;
  title: string;
  description: string;
  state: ReturnType<typeof useLogos>["firma"];
  onChange: (kind: LogoKind) => void;
  onReset: (kind: LogoKind) => void;
}

function LogoCard({ kind, title, description, state, onChange, onReset }: LogoCardProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-card p-6">
      <div className="space-y-1">
        <h3 className="text-sm font-bold">{title}</h3>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>

      <div className="flex h-32 items-center justify-center rounded-lg border border-dashed bg-muted/30 p-3">
        {state.loading ? (
          <div className="size-6 animate-pulse rounded bg-muted" />
        ) : state.data_url ? (
          <img src={state.data_url} alt={title} className="max-h-full max-w-full object-contain" />
        ) : (
          <div className="flex flex-col items-center gap-1 text-muted-foreground">
            <ImageIcon size={24} className="opacity-40" />
            <span className="text-[11px]">Sin logo configurado</span>
          </div>
        )}
      </div>

      {state.error && (
        <p className="flex items-center gap-1.5 text-xs text-destructive">
          <AlertCircle size={12} className="shrink-0" /> {state.error}
        </p>
      )}

      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="flex-1 gap-1.5" onClick={() => onChange(kind)}>
          <Upload size={13} /> Cambiar
        </Button>
        <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => onReset(kind)}>
          <RotateCcw size={13} /> Restaurar
        </Button>
      </div>
    </div>
  );
}

/** Logos del agente (carpeta de assets local): solo en la app de escritorio. */
export function LogoSettings() {
  const { firma, vistoBueno, refreshAll, save, reset } = useLogos();

  useEffect(() => {
    refreshAll();
    // Solo al montar — refreshAll es estable (useCallback).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = async (kind: LogoKind) => {
    const picked = await pickFile(["png"], "Imagen (PNG)");
    if (picked) await save(kind, picked.bytes);
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <LogoCard
        kind="firma"
        title="Logo de firma"
        description="Aparece en el sello de firma digital normal."
        state={firma}
        onChange={handleChange}
        onReset={reset}
      />
      <LogoCard
        kind="visto_bueno"
        title="Logo de Visto Bueno"
        description="Aparece en el sello de Visto Bueno."
        state={vistoBueno}
        onChange={handleChange}
        onReset={reset}
      />
    </div>
  );
}
