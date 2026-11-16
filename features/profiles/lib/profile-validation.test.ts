import { describe, expect, it } from 'vitest';
import { emptyProfile, normalizeProfile, parsePages, validateProfile } from './profile-validation';

const base = () => ({ ...emptyProfile(null), name: 'Firma SGD' });

describe('validateProfile', () => {
  it('accepts the defaults with a name', () => {
    expect(validateProfile(base())).toEqual({});
  });

  it('requires a name', () => {
    expect(validateProfile({ ...base(), name: '  ' }).name).toBeDefined();
  });

  it('rejects LTA with an explanation', () => {
    expect(validateProfile({ ...base(), signature_level: 'LTA' as never }).signature_level).toMatch(/LT/);
  });

  it('requires a TSA for T and LT', () => {
    expect(validateProfile({ ...base(), signature_level: 'T' }).tsa_url).toMatch(/TSA/);
    expect(validateProfile({ ...base(), signature_level: 'LT' }).tsa_url).toMatch(/TSA/);
    expect(validateProfile({ ...base(), signature_level: 'T', tsa_url: 'http://tsa.example/tsr' })).toEqual({});
    expect(validateProfile({ ...base(), signature_level: 'T', tsa_url: 'ftp://x' }).tsa_url).toMatch(/http/);
  });

  it('requires pages for list mode', () => {
    expect(validateProfile({ ...base(), page_mode: 'list' }).pages).toBeDefined();
    expect(validateProfile({ ...base(), page_mode: 'list', pages: [0] }).pages).toBeDefined();
    expect(validateProfile({ ...base(), page_mode: 'list', pages: [1, 3] })).toEqual({});
  });

  it('checks stamp fractions', () => {
    expect(validateProfile({ ...base(), stamp_x: 1.5 }).stamp_x).toBeDefined();
    expect(validateProfile({ ...base(), stamp_y: -0.1 }).stamp_y).toBeDefined();
    expect(validateProfile({ ...base(), stamp_x: Number.NaN }).stamp_x).toBeDefined();
  });

  it('checks the logo URL', () => {
    expect(validateProfile({ ...base(), logo_url: 'logo.png' }).logo_url).toBeDefined();
  });
});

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

describe('normalizeProfile', () => {
  it('trims, drops TSA for B and pages outside list mode', () => {
    const p = normalizeProfile({ ...base(), name: ' X ', tsa_url: 'http://t', pages: [2, 1] });
    expect(p.name).toBe('X');
    expect(p.tsa_url).toBe('');
    expect(p.pages).toEqual([]);
    expect(normalizeProfile({ ...base(), page_mode: 'list', pages: [3, 1, 3] }).pages).toEqual([1, 3]);
  });
});
