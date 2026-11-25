import { AlertTriangle } from 'lucide-react';
import type { JSX } from 'react';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { KeyRawRevealProps } from '../types';

// The plaintext key, shown once right after creating it
export const KeyRawReveal = ({ result, onDone, instructions }: KeyRawRevealProps): JSX.Element => (
  <>
    <DialogHeader>
      <DialogTitle>API key de «{result.name}»</DialogTitle>
      <DialogDescription>Entrégala al equipo del sistema por un canal seguro.</DialogDescription>
    </DialogHeader>
    <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
      <AlertTriangle size={16} className="shrink-0" />
      <span>Esta es la única vez que se muestra. La API solo guarda su hash: si se pierde, revócala y crea otra.</span>
    </div>
    <div className="flex items-center gap-2">
      <code className="flex-1 break-all rounded-md border bg-muted/50 px-3 py-2 font-mono text-xs select-all">{result.key}</code>
      <CopyButton value={result.key} />
    </div>
    {instructions}
    <DialogFooter>
      <Button onClick={onDone}>Ya la guardé</Button>
    </DialogFooter>
  </>
);
