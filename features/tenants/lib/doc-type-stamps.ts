import { formatPages, PAGE_MODES, parsePages } from '@/features/profiles/lib/profile-validation';
import { STAMP_STYLES } from '@/features/profiles/lib/stamp-style';
import type { ApiFailure } from '@/lib/api/types';
import type { DocTypeStamp, DocumentType, PutDocTypeStampInput, StampFormValues, StampRow } from '../types';

// tramitedoc-api accepts up to 50 pages in a list
export const MAX_STAMP_PAGES = 50;

export const STAMP_CONFLICT = 'Otro usuario (o el SGD) cambió esta posición desde que la abriste. Vuelve a cargarla antes de guardar.';

const PAGES_LABEL: Record<DocTypeStamp['page_mode'], string> = { first: 'Primera', last: 'Última', all: 'Todas', list: 'Lista' };

export const stampPagesSummary = (s: Pick<DocTypeStamp, 'page_mode' | 'pages'>): string => (s.page_mode === 'list' ? `Lista: ${formatPages(s.pages)}` : PAGES_LABEL[s.page_mode]);

// "60 % · 12 %" from the left and from the top
export const stampPositionSummary = (s: Pick<DocTypeStamp, 'stamp_x' | 'stamp_y'>): string => (s.stamp_x === 0 && s.stamp_y === 0 ? 'Por defecto' : `${Math.round(s.stamp_x * 1000) / 10} % · ${Math.round(s.stamp_y * 1000) / 10} %`);

// Who made the last change, in words
export const stampAuthor = (updatedBy: string): string => (updatedBy.startsWith('sgd:') ? 'SGD' : updatedBy.startsWith('console:') ? 'Consola' : updatedBy || '—');

export const emptyStampForm = (code = ''): StampFormValues => ({ code, style: 'firma', pageMode: 'last', pages: '', position: { x: 0, y: 0 }, locked: true });

export const stampFormFrom = (s: DocTypeStamp): StampFormValues => ({ code: s.code, style: s.stamp_style, pageMode: s.page_mode, pages: formatPages(s.pages), position: { x: s.stamp_x, y: s.stamp_y }, locked: s.locked });

const fraction = (v: number): boolean => Number.isFinite(v) && v >= 0 && v <= 1;

// The PUT body, or the reason it cannot be sent
export const stampInputFrom = (v: StampFormValues, version?: number): { input: PutDocTypeStampInput } | { error: string } => {
  if (!v.code) return { error: 'Elige el tipo de documento.' };
  if (!STAMP_STYLES.includes(v.style)) return { error: 'Estilo de sello no válido.' };
  if (!PAGE_MODES.includes(v.pageMode)) return { error: 'Elige en qué hojas va el sello.' };
  if (!fraction(v.position.x) || !fraction(v.position.y)) return { error: 'La posición debe estar dentro de la página.' };
  let pages: number[] | undefined;
  if (v.pageMode === 'list') {
    try {
      pages = parsePages(v.pages);
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Páginas no válidas.' };
    }
    if (!pages.length) return { error: 'Indica al menos una página.' };
    if (pages.length > MAX_STAMP_PAGES) return { error: `Como máximo ${MAX_STAMP_PAGES} páginas.` };
  }
  return { input: { page_mode: v.pageMode, pages, stamp_x: v.position.x, stamp_y: v.position.y, locked: v.locked, version } };
};

// The PUT failure as the dialog shows it
export const stampSaveError = (f: ApiFailure): string => {
  if (f.status === 409) return STAMP_CONFLICT;
  if (f.status === 404) return 'El SGD ya no tiene ese tipo de documento: sincroniza el catálogo desde el SGD.';
  return f.message;
};

// One row per stamp, by type name and then style order
export const stampRows = (stamps: DocTypeStamp[], types: DocumentType[]): StampRow[] => {
  const names = new Map(types.map((t) => [t.code, t.name]));
  return stamps.map((stamp) => ({ stamp, typeName: names.get(stamp.code) ?? '' })).sort((a, b) => (a.typeName || a.stamp.code).localeCompare(b.typeName || b.stamp.code, 'es') || STAMP_STYLES.indexOf(a.stamp.stamp_style) - STAMP_STYLES.indexOf(b.stamp.stamp_style));
};
