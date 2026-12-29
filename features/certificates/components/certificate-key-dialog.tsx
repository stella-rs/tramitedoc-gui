import type { JSX } from 'react';
import { PinModal } from '@/features/signer/components/pin-modal';
import type { CertificateKeyDialogProps } from '../types';

// Asks for the key of a protected server certificate before signing with it
export const CertificateKeyDialog = ({ prompt, confirm, cancel }: CertificateKeyDialogProps): JSX.Element => (
  <PinModal isOpen={!!prompt} onConfirm={confirm} onCancel={cancel} title="Clave del certificado" description="Es la que protege este certificado; se pide en cada firma." label="Clave" placeholder="Escribe la clave" error={prompt?.error} />
);
