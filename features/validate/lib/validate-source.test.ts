import { describe, expect, it } from 'vitest';
import { resolveValidateSource } from './validate-source';

describe('resolveValidateSource', () => {
  it('keeps the user choice', () => {
    expect(resolveValidateSource('server', true, true)).toBe('server');
    expect(resolveValidateSource('agent', false, true)).toBe('agent');
  });

  it('uses the agent while connected, else the server when signed in', () => {
    expect(resolveValidateSource(null, true, true)).toBe('agent');
    expect(resolveValidateSource(null, false, true)).toBe('server');
    expect(resolveValidateSource(null, false, false)).toBe('agent');
  });
});
