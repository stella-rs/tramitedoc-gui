import type { PageMode } from '../types';

export const PAGE_MODES: PageMode[] = ['first', 'last', 'all', 'list'];

export const PAGE_MODE_LABELS: Record<PageMode, string> = {
  first: 'Primera página',
  last: 'Última página',
  all: 'Todas las páginas',
  list: 'Páginas específicas',
};

// "1, 3-5" → [1, 3, 4, 5] (sorted, no repeats); throws on anything invalid
export const parsePages = (text: string): number[] => {
  const pages = new Set<number>();
  for (const part of text.split(/[,;\s]+/).filter(Boolean)) {
    const range = part.match(/^(\d+)-(\d+)$/);
    if (range) {
      const [from, to] = [Number(range[1]), Number(range[2])];
      if (from < 1 || to < from || to - from > 10000) throw new Error(`Rango inválido: ${part}`);
      for (let n = from; n <= to; n++) pages.add(n);
    } else if (/^\d+$/.test(part) && Number(part) >= 1) {
      pages.add(Number(part));
    } else {
      throw new Error(`Página inválida: ${part}`);
    }
  }
  return [...pages].sort((a, b) => a - b);
};

export const formatPages = (pages: number[]): string => pages.join(', ');
