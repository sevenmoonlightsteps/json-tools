import { describe, it, expect } from 'vitest';
import { queryJsonPath, queryDotPath } from '../lib/jsonpath';

const DATA = {
  store: {
    books: [
      { title: 'Clean Code', price: 30, author: 'Martin' },
      { title: 'SICP', price: 45, author: 'Abelson' },
    ],
    owner: 'Alice',
  },
};

describe('queryJsonPath', () => {
  it('returns full data for empty path', () => {
    const r = queryJsonPath(DATA, '');
    expect(r.value).toBe(DATA);
  });

  it('returns root with $', () => {
    const r = queryJsonPath(DATA, '$');
    expect((r.value as unknown[])[0]).toEqual(DATA);
  });

  it('selects a nested field', () => {
    const r = queryJsonPath(DATA, '$.store.owner');
    expect(r.value).toEqual(['Alice']);
  });

  it('selects all book titles', () => {
    const r = queryJsonPath(DATA, '$.store.books[*].title');
    expect(r.value).toEqual(['Clean Code', 'SICP']);
  });

  it('filters by condition', () => {
    const r = queryJsonPath(DATA, '$.store.books[?(@.price > 40)].title');
    expect(r.value).toEqual(['SICP']);
  });

  it('returns empty array for non-matching path', () => {
    const r = queryJsonPath(DATA, '$.store.nonexistent');
    expect(r.value).toEqual([]);
  });

  it('returns error for invalid expression', () => {
    // $.[( has an unclosed paren — jsonpath-plus throws on this
    const r = queryJsonPath(DATA, '$.[( ');
    expect(r.error).toBeTruthy();
  });
});

describe('queryDotPath', () => {
  it('returns full data for empty path', () => {
    const r = queryDotPath(DATA, '');
    expect(r.value).toBe(DATA);
  });

  it('accesses a top-level key', () => {
    const r = queryDotPath(DATA, 'store');
    expect((r.value as typeof DATA['store']).owner).toBe('Alice');
  });

  it('accesses a nested key', () => {
    const r = queryDotPath(DATA, 'store.owner');
    expect(r.value).toBe('Alice');
  });

  it('accesses array element by index', () => {
    const r = queryDotPath(DATA, 'store.books.0.title');
    expect(r.value).toBe('Clean Code');
  });

  it('returns undefined for missing key', () => {
    const r = queryDotPath(DATA, 'store.missing');
    expect(r.value).toBeUndefined();
  });

  it('returns error when trying to key into array with non-numeric', () => {
    const r = queryDotPath(DATA, 'store.books.title');
    expect(r.error).toContain('numeric index');
  });
});
