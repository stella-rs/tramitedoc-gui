import { describe, expect, it } from 'vitest';
import { formatPdfDate } from './pdf-date';

describe('formatPdfDate', () => {
  it('formats PDF dates and passes other text through', () => {
    expect(formatPdfDate("20261113031557-05'00'")).toBe('13/11/2026 03:15');
    expect(formatPdfDate('ayer')).toBe('ayer');
    expect(formatPdfDate('')).toBe('—');
  });
});
