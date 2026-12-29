import { describe, expect, it } from 'vitest';
import { parsePages } from './page-modes';

describe('parsePages', () => {
  it('parses lists and ranges', () => {
    expect(parsePages('3, 1 5-7,1')).toEqual([1, 3, 5, 6, 7]);
    expect(parsePages('')).toEqual([]);
  });

  it('rejects invalid input', () => {
    expect(() => parsePages('0')).toThrow();
    expect(() => parsePages('a')).toThrow();
    expect(() => parsePages('5-2')).toThrow();
  });
});
