import { describe, it, expect } from 'vitest';
import { jsonToCsv, csvToJson, flattenObject, ARRAY_SEPARATOR } from '../lib/csv';

describe('flattenObject', () => {
  it('passes through flat objects unchanged', () => {
    expect(flattenObject({ a: 1, b: 'x' })).toEqual({ a: 1, b: 'x' });
  });

  it('flattens nested objects with dot separator', () => {
    const r = flattenObject({ user: { name: 'Alice', age: 30 } });
    expect(r).toEqual({ 'user.name': 'Alice', 'user.age': 30 });
  });

  it('joins primitive arrays with pipe separator', () => {
    const r = flattenObject({ tags: ['a', 'b', 'c'] });
    expect(r['tags']).toBe(`a${ARRAY_SEPARATOR}b${ARRAY_SEPARATOR}c`);
  });

  it('stringifies object arrays as JSON (expansion is at row level)', () => {
    const r = flattenObject({ items: [{ id: 1 }, { id: 2 }] });
    expect(typeof r['items']).toBe('string');
  });

  it('handles null values', () => {
    expect(flattenObject({ x: null })).toEqual({ x: null });
  });

  it('handles empty arrays as empty string', () => {
    expect(flattenObject({ arr: [] })).toEqual({ arr: '' });
  });

  it('uses prefix for nested keys', () => {
    const r = flattenObject({ b: 2 }, 'a');
    expect(r).toEqual({ 'a.b': 2 });
  });
});

describe('jsonToCsv + csvToJson round-trip (flat)', () => {
  it('converts array of flat objects to CSV and back', () => {
    const data = [{ name: 'Alice', age: 30 }, { name: 'Bob', age: 25 }];
    const csv = jsonToCsv(data);
    expect(csv).toContain('name');
    expect(csv).toContain('Alice');
    const back = csvToJson(csv) as Array<Record<string, unknown>>;
    expect(back[0]['name']).toBe('Alice');
    expect(back[1]['name']).toBe('Bob');
  });

  it('handles single object (wrapped to array)', () => {
    const csv = jsonToCsv({ a: 1, b: 2 });
    expect(csv).toContain('a');
    expect(csv).toContain('1');
  });

  it('handles empty array', () => {
    expect(jsonToCsv([])).toBe('');
  });

  it('converts array of primitives to single-column CSV', () => {
    const csv = jsonToCsv([1, 2, 3]);
    expect(csv).toContain('value');
    expect(csv).toContain('1');
  });
});

describe('jsonToCsv nested flattening', () => {
  it('flattens nested objects to dot-path columns', () => {
    const data = [{ id: 1, address: { city: 'Montreal', zip: 'H1A' } }];
    const csv = jsonToCsv(data);
    expect(csv).toContain('address.city');
    expect(csv).toContain('Montreal');
  });

  it('joins primitive arrays with pipe in a single cell', () => {
    const data = [{ name: 'Alice', tags: ['admin', 'user'] }];
    const csv = jsonToCsv(data);
    expect(csv).toContain(`admin${ARRAY_SEPARATOR}user`);
  });

  it('expands object arrays into multiple rows with parent fields repeated', () => {
    const data = [{ name: 'Alice', orders: [{ id: 1 }, { id: 2 }] }];
    const csv = jsonToCsv(data);
    const lines = csv.trim().split('\n');
    // header + 2 data rows
    expect(lines.length).toBe(3);
    // Alice should appear in both rows
    expect(lines[1]).toContain('Alice');
    expect(lines[2]).toContain('Alice');
  });
});

describe('csvToJson', () => {
  it('parses basic CSV', () => {
    const r = csvToJson('name,age\nAlice,30\nBob,25') as Array<Record<string, unknown>>;
    expect(r).toHaveLength(2);
    expect(r[0]['name']).toBe('Alice');
    expect(r[1]['age']).toBe(25);
  });

  it('returns empty array for header-only CSV', () => {
    const r = csvToJson('name,age\n');
    expect(r).toHaveLength(0);
  });
});
