import type { PageMode, SignatureLevel, SigningProfile } from '../types';

export const LEVEL_OPTIONS: { value: SignatureLevel; label: string }[] = [
  { value: 'B', label: 'B · básica (PAdES-B-B)' },
  { value: 'T', label: 'T · con sello de tiempo (PAdES-B-T)' },
  { value: 'LT', label: 'LT · largo plazo (PAdES-B-LT)' },
];

export const PAGE_MODE_LABELS: Record<PageMode, string> = {
  first: 'Primera página',
  last: 'Última página',
  all: 'Todas las páginas',
  list: 'Páginas específicas',
};

// Reason suggestions: the signer's options plus the V°B° one
export const REASON_SUGGESTIONS = ['Soy el autor del documento', 'En señal de conformidad', 'Por encargo', 'Doy fe', 'Doy V° B°'];

const PAGES_LABEL: Record<PageMode, string> = { first: 'Primera', last: 'Última', all: 'Todas', list: 'Lista' };

export const pagesSummary = (p: SigningProfile): string => (p.page_mode === 'list' ? `Lista: ${p.pages.join(', ')}` : PAGES_LABEL[p.page_mode]);

export const positionSummary = (p: SigningProfile): string => (p.stamp_x === 0 && p.stamp_y === 0 ? 'Por defecto' : `${p.stamp_x.toFixed(3)}, ${p.stamp_y.toFixed(3)}`);
