import { CheckSquare, Settings2, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SignerMode, SignerTab } from "@/hooks/use-signer-state";

const TAB_CONFIG: Record<SignerMode, { quick: { label: string; icon: typeof Zap }; advanced: { label: string } }> = {
  firma: { quick: { label: "Firma Rápida", icon: Zap }, advanced: { label: "Avanzado" } },
  visto_bueno: { quick: { label: "Visto Bueno", icon: CheckSquare }, advanced: { label: "Avanzado VB" } },
};

export const BUTTON_LABEL: Record<SignerMode, Record<SignerTab, string>> = {
  firma: { quick: "Firmar", advanced: "Firmar (Avanzado)" },
  visto_bueno: { quick: "Dar Visto Bueno", advanced: "V°B° (Avanzado)" },
};

interface SignerTabSelectorProps {
  mode: SignerMode;
  activeTab: SignerTab;
  onChange: (tab: SignerTab) => void;
}

export function SignerTabSelector({ mode, activeTab, onChange }: SignerTabSelectorProps) {
  const config = TAB_CONFIG[mode];
  return (
    <div className="flex bg-secondary p-1 rounded-lg shrink-0">
      {(["quick", "advanced"] as SignerTab[]).map((tab) => {
        const label = tab === "quick" ? config.quick.label : config.advanced.label;
        const Icon = tab === "quick" ? config.quick.icon : Settings2;
        return (
          <button
            key={tab}
            onClick={() => onChange(tab)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-bold rounded-md transition-all",
              activeTab === tab ? "bg-background shadow-sm text-brand" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon size={14} /> {label}
          </button>
        );
      })}
    </div>
  );
}
