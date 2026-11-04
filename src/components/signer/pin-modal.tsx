import { useState } from "react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Key, ShieldCheck, Eye, EyeOff } from "lucide-react";

interface PinModalProps {
  isOpen: boolean;
  onConfirm: (pin: string) => void;
  onCancel: () => void;
}

export function PinModal({ isOpen, onConfirm, onCancel }: PinModalProps) {
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);

  const handleConfirm = () => {
    if (!pin) return;
    onConfirm(pin);
    setPin("");
  };

  const handleCancel = () => {
    setPin("");
    setShowPin(false);
    onCancel();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleConfirm();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleCancel()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="bg-primary/10 p-2 rounded-lg text-primary">
              <ShieldCheck size={20} />
            </div>
            <div>
              <DialogTitle className="text-base">Clave de Firma</DialogTitle>
              <DialogDescription className="text-xs">
                Ingresa el PIN de tu certificado digital para continuar.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="py-2">
          <label className="text-xs font-semibold flex items-center gap-2 mb-2 text-foreground/80">
            <Key size={13} className="text-primary" />
            PIN de Firma
          </label>
          <div className="relative">
            <input
              type={showPin ? "text" : "password"}
              autoFocus
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="••••••"
              className={cn(
                "flex h-10 w-full rounded-md border border-primary/30 bg-transparent px-3 pr-10 py-2 text-sm tracking-widest placeholder:tracking-normal placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              )}
            />
            <button
              type="button"
              onClick={() => setShowPin((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
              aria-label={showPin ? "Ocultar clave" : "Mostrar clave"}
            >
              {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleCancel}>
            Cancelar
          </Button>
          <Button onClick={handleConfirm} disabled={!pin} className="gap-2">
            <Key size={14} />
            Confirmar y Firmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
