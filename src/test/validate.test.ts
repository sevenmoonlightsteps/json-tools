import { describe, it, expect } from 'vitest';
import { validateJson } from '../lib/validate';

describe('validateJson', () => {
  it('returns valid for well-formed JSON', () => {
    expect(validateJson('{"a":1}')).toEqual({ valid: true });
  });

  it('returns valid for arrays', () => {
    expect(validateJson('[1,2,3]')).toEqual({ valid: true });
  });

  it('returns valid for null literal', () => {
    expect(validateJson('null')).toEqual({ valid: true });
  });

  it('returns invalid for empty string', () => {
    const r = validateJson('  ');
    expect(r.valid).toBe(false);
    expect(r.error).toMatch(/empty/i);
  });

  it('returns invalid with error message for trailing comma', () => {
    const r = validateJson('{"a":1,}');
    expect(r.valid).toBe(false);
    expect(r.error).toBeTruthy();
  });

  it('includes line/col for syntax errors when V8 embeds position', () => {
    // V8 embeds "line N column M" only for some errors; we verify the field
    // is a number when present, but do not require it (engine-dependent).
    const r = validateJson('{a:1}');
    expect(r.valid).toBe(false);
    if (r.line !== undefined) {
      expect(r.line).toBeTypeOf('number');
    }
    if (r.col !== undefined) {
      expect(r.col).toBeTypeOf('number');
    }
  });

  it('returns invalid for unquoted key', () => {
    const r = validateJson('{a: 1}');
    expect(r.valid).toBe(false);
  });
});
