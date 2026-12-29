'use client';

import { Loader2 } from 'lucide-react';
import { useState, type FormEvent, type JSX } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox, Field, Input } from '@/components/ui/form';
import { TenantSelect } from '@/features/tenants/components/tenant-select';
import { useUpdateCertificate } from '../hooks/use-update-certificate';
import type { CertificateEditDialogProps } from '../types';
import { CertificateKeyFields } from './certificate-key-fields';
import { TestCertificateToggle } from './test-certificate-toggle';

// Name, entity, test flag, allowed users and active flag of a stored certificate
export const CertificateEditDialog = ({ certificate, onClose, onSaved }: CertificateEditDialogProps): JSX.Element => {
  const { busy, error, update, reset } = useUpdateCertificate();
  const [name, setName] = useState('');
  const [subjects, setSubjects] = useState('');
  const [active, setActive] = useState(true);
  const [tenantId, setTenantId] = useState('');
  const [isTest, setIsTest] = useState(false);
  const [newKey, setNewKey] = useState({ key: '', repeated: '' });
  // Form reset when another certificate opens (state adjusted during render, not in an effect)
  const [shownId, setShownId] = useState<string | null>(null);
  if (certificate && certificate.id !== shownId) {
    setShownId(certificate.id);
    setName(certificate.name);
    setSubjects(certificate.allowed_subjects.join('\n'));
    setActive(certificate.is_active);
    setTenantId(certificate.tenant_id ?? '');
    setIsTest(!!certificate.is_test);
    setNewKey({ key: '', repeated: '' });
    reset();
  }

  const close = (): void => {
    setShownId(null);
    onClose();
  };

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (!certificate) return;
    if (await update(certificate, { name, subjects, active, tenantId, isTest, newKey })) {
      onSaved();
      close();
    }
  };

  return (
    <Dialog open={!!certificate} onOpenChange={(o): void => (!o && !busy ? close() : undefined)}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Editar certificado</DialogTitle>
            <DialogDescription>{certificate?.dni ? `El usuario con DNI ${certificate.dni} siempre puede usarlo.` : 'El certificado no trae DNI: solo lo usan los autorizados.'}</DialogDescription>
          </DialogHeader>
          <Field label="Nombre" htmlFor="cert-edit-name">
            <Input id="cert-edit-name" placeholder="Ej.: Firma de Gerencia General" value={name} onChange={(e): void => setName(e.target.value)} />
          </Field>
          <Field label="Entidad" htmlFor="cert-edit-tenant" hint="Solo los usuarios del Zitadel de esta entidad pueden usarlo.">
            <TenantSelect id="cert-edit-tenant" value={tenantId} onChange={setTenantId} />
          </Field>
          <TestCertificateToggle id="cert-edit-test" tenantId={tenantId} checked={isTest} onChange={setIsTest} />
          <Field label="Otros usuarios autorizados" htmlFor="cert-edit-subjects" hint="ID de usuario de Zitadel (sub), uno por línea.">
            <textarea id="cert-edit-subjects" rows={3} placeholder={'312345678901234567\n312345678901234568'} value={subjects} onChange={(e): void => setSubjects(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </Field>
          <CertificateKeyFields id="cert-edit-key" label="Nueva clave (opcional)" value={newKey} onChange={setNewKey} hint={certificate?.has_key ? 'Déjala vacía para no cambiarla. Una nueva reemplaza a la olvidada y lo desbloquea.' : 'Este certificado firma sin clave: ponle una para protegerlo. Mínimo 8 caracteres.'} />
          <Checkbox label="Activo" description="Desactivado, nadie puede firmar con él." checked={active} onChange={(e): void => setActive(e.target.checked)} />
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={close} disabled={busy}>
              Cancelar
            </Button>
            <Button type="submit" disabled={busy} className="gap-2">
              {busy && <Loader2 size={14} className="animate-spin" />} Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
