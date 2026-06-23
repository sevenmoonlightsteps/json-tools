import { JSONPath } from 'jsonpath-plus';

export interface QueryResult {
  value: unknown;
  error?: string;
}

/**
 * Evaluate a JSONPath expression against a parsed JSON value.
 * Returns the matched nodes (may be an array of 0..N results).
 * Always returns an array; wraps single-node results in [].
 */
export function queryJsonPath(data: unknown, path: string): QueryResult {
  if (!path.trim()) return { value: data };
  try {
    const result = JSONPath({ path, json: data as object, wrap: true });
    return { value: result };
  } catch (e) {
    return { value: null, error: (e as Error).message };
  }
}

/**
 * Dot-path query: simple nested property access using dot notation.
 * e.g. "user.name" on { user: { name: "Alice" } } -> "Alice"
 * Array index: "items.0.id" -> items[0].id
 */
export function queryDotPath(data: unknown, path: string): QueryResult {
  if (!path.trim()) return { value: data };
  try {
    const parts = path.split('.');
    let current: unknown = data;
    for (const part of parts) {
      if (current === null || current === undefined) {
        return { value: undefined };
      }
      if (Array.isArray(current)) {
        const idx = parseInt(part, 10);
        if (isNaN(idx)) {
          return { value: undefined, error: `Cannot access key "${part}" on an array; use a numeric index` };
        }
        current = current[idx];
      } else if (typeof current === 'object') {
        current = (current as Record<string, unknown>)[part];
      } else {
        return { value: undefined, error: `Cannot access key "${part}" on ${typeof current}` };
      }
    }
    return { value: current };
  } catch (e) {
    return { value: null, error: (e as Error).message };
  }
}
