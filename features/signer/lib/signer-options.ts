import { CheckSquare, FileCheck, Zap, type LucideIcon } from 'lucide-react';
import type { PageMode, SignerMode, SignerTab } from '../types';

// Mode switch of the Firmar page
export const SIGNER_MODES: { value: SignerMode; label: string; icon: LucideIcon }[] = [
  { value: 'firma', label: 'Firma Digital', icon: FileCheck },
  { value: 'visto_bueno', label: 'Visto Bueno', icon: CheckSquare },
];

// Quick-tab label and icon per mode (the advanced tab always uses Settings2)
export const TAB_CONFIG: Record<SignerMode, { quick: { label: string; icon: LucideIcon }; advanced: { label: string } }> = {
  firma: { quick: { label: 'Firma Rápida', icon: Zap }, advanced: { label: 'Avanzado' } },
  visto_bueno: { quick: { label: 'Visto Bueno', icon: CheckSquare }, advanced: { label: 'Avanzado VB' } },
};

export const BUTTON_LABEL: Record<SignerMode, Record<SignerTab, string>> = {
  firma: { quick: 'Firmar', advanced: 'Firmar (Avanzado)' },
  visto_bueno: { quick: 'Dar Visto Bueno', advanced: 'V°B° (Avanzado)' },
};

// Same reasons the SGD web offers for "Firma Digital" (configurable per office there, so taken from its UI)
export const MOTIVO_OPTIONS = ['Soy el autor del documento', 'En señal de conformidad', 'Por encargo', 'Doy fe'];

export const DEFAULT_MOTIVO = MOTIVO_OPTIONS[0];

export const VISTO_BUENO_MOTIVO = 'Doy V° B°';

export const PAGE_MODES: readonly { id: PageMode; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'first', label: 'Primera' },
  { id: 'last', label: 'Última' },
  { id: 'list', label: 'Selección' },
];

// Stamp box drawn while picking its position
export const STAMP_SIZE = { firma: { w: 110, h: 55 }, visto_bueno: { w: 80, h: 80 } } as const;
