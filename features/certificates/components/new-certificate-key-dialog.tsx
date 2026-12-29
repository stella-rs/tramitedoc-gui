'use client';

import { KeyRound } from 'lucide-react';
import { useState, type FormEvent, type JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { keyProblem } from '../lib/certificate-key';
import type { NewCertificateKeyDialogProps, NewKey } from '../types';
import { CertificateKeyFields } from './certificate-key-fields';

const EMPTY: NewKey = { key: '', repeated: '' };

// Key that will protect the certificates about to be generated
export const NewCertificateKeyDialog = ({ count, replacing = 0, open, onConfirm, onCancel }: NewCertificateKeyDialogProps): JSX.Element => {
  const [value, setValue] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);

  const clear = (): void => {
    setValue(EMPTY);
    setError(null);
  };

  const submit = (e: FormEvent): void => {
    e.preventDefault();
    const problem = keyProblem(value.key, value.repeated);
    if (problem) return setError(problem);
    clear();
    onConfirm(value.key);
  };

  const cancel = (): void => {
    clear();
    onCancel();
  };

  return (
    <Dialog open={open} onOpenChange={(o): void => (o ? undefined : cancel())}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Protege {count === 1 ? 'el certificado' : 'los certificados'} con una clave</DialogTitle>
            <DialogDescription>{count === 1 ? 'Se pedirá cada vez que se firme con él.' : `Los ${count} certificados tendrán la misma clave y se pedirá cada vez que se firme con uno de ellos.`}</DialogDescription>
            {replacing > 0 && <p className="text-xs text-warning">{replacing === 1 ? 'Se reemplaza un certificado que ya existe: el anterior y su clave dejan de servir.' : `Se reemplazan ${replacing} certificados que ya existen: los anteriores y sus claves dejan de servir.`}</p>}
          </DialogHeader>
          <CertificateKeyFields id="new-cert-key" label="Clave" value={value} onChange={setValue} error={error} hint="Mínimo 8 caracteres. Guárdala: no se puede recuperar, solo cambiar." />
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={cancel}>
              Cancelar
            </Button>
            <Button type="submit" className="gap-2">
              <KeyRound size={14} /> {count === 1 && replacing ? 'Regenerar' : `Generar ${count}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
