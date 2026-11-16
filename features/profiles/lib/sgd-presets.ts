import type { ProfileInput, SgdPreset } from '../types';
import { emptyProfile, normalizeProfile } from './profile-validation';
import { A4, clampStamp, STAMP_SIZE } from './stamp-math';

// Gap between the SGD signature block and the stamp, in points
const GAP = 8;

// Signature block ("DOCUMENTO FIRMADO DIGITALMENTE POR:" + name + cargo) of each SGD template, measured with pdf.js on
// testdata/pdf/sgd-*.pdf: right edge and top of the block in points from the top-left. Always on page 1.
const BLOCKS: { template: string; doc: string; right: number; top: number }[] = [
  { template: 'sgd-carta', doc: 'Carta', right: 403, top: 350 },
  { template: 'sgd-informe', doc: 'Informe', right: 425, top: 531 },
  { template: 'sgd-informe-tecnico', doc: 'Informe técnico', right: 425, top: 602 },
  { template: 'sgd-memorandum', doc: 'Memorándum', right: 425, top: 563 },
  { template: 'sgd-memorandum-multiple', doc: 'Memorándum múltiple', right: 425, top: 570 },
  { template: 'sgd-oficio', doc: 'Oficio', right: 403, top: 317 },
  { template: 'sgd-oficio-multiple', doc: 'Oficio múltiple', right: 425, top: 592 },
  { template: 'sgd-proveido', doc: 'Proveído', right: 425, top: 563 },
  { template: 'sgd-solicitud', doc: 'Solicitud', right: 407, top: 456 },
];

// Signature stamp to the right of the block, top-aligned with it
export const besideBlock = (right: number, top: number): { stamp_x: number; stamp_y: number } => {
  const f = clampStamp({ x: (right + GAP) / A4.w, y: top / A4.h }, A4, STAMP_SIZE.firma);
  return { stamp_x: f.x, stamp_y: f.y };
};

const profile = (keyId: string | null, patch: Partial<ProfileInput>): ProfileInput => normalizeProfile({ ...emptyProfile(keyId), ...patch });

// One signature profile per SGD document type, plus the system-wide V°B° and Recibido
export const SGD_PRESETS: SgdPreset[] = [
  ...BLOCKS.map((b): SgdPreset => ({
    id: b.template,
    name: `SGD · ${b.doc}`,
    description: `Firma en la primera página, a la derecha del bloque «Documento firmado digitalmente por» de la plantilla.`,
    template: b.template,
    build: (keyId) => profile(keyId, { name: `SGD · ${b.doc}`, stamp_style: 'firma', page_mode: 'first', ...besideBlock(b.right, b.top) }),
  })),
  {
    id: 'sgd-visto-bueno',
    name: 'SGD · Visto bueno',
    description: 'V°B° en todas las páginas, en la posición por defecto (abajo a la izquierda, sobre el pie).',
    template: 'sgd-memorandum-multiple',
    build: (keyId) => profile(keyId, { name: 'SGD · Visto bueno', stamp_style: 'visto_bueno', page_mode: 'all', reason: 'Doy V°B°' }),
  },
  {
    id: 'sgd-recibido',
    name: 'SGD · Recibido',
    description: 'Sello de recibido (logo + RECIBIDO + fecha) en la primera página, en la posición por defecto.',
    template: 'sgd-oficio',
    build: (keyId) => profile(keyId, { name: 'SGD · Recibido', stamp_style: 'recibido', page_mode: 'first', reason: 'Recibido' }),
  },
];

// Presets whose name already exists for that owner are skipped, so running it twice creates nothing new
export const missingPresets = (presets: SgdPreset[], existing: { name: string; key_id: string | null }[], keyId: string | null): SgdPreset[] => {
  const taken = new Set(existing.filter((p) => p.key_id === keyId).map((p) => p.name.trim().toLowerCase()));
  return presets.filter((p) => !taken.has(p.name.toLowerCase()));
};

// Template a profile was made for (an SGD preset, by name), to show it as the sample page; null = blank A4
export const sampleTemplateFor = (profileName: string): string | null => SGD_PRESETS.find((p) => p.name.toLowerCase() === profileName.trim().toLowerCase())?.template ?? null;
