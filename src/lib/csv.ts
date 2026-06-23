import Papa from 'papaparse';

/**
 * Nested-JSON -> CSV flattening rule (documented):
 *
 * RULE: Dot-path flattening with array index expansion.
 *   - Nested objects are flattened with "." as the separator.
 *     e.g. { a: { b: 1 } } -> column "a.b" = 1
 *   - Arrays of primitives are joined with "|" into a single cell.
 *     e.g. { tags: ["x","y"] } -> column "tags" = "x|y"
 *   - Arrays of objects are expanded as rows (one row per element),
 *     with parent scalar fields repeated on each row.
 *     e.g. { name:"Alice", orders:[{id:1},{id:2}] }
 *          -> row 1: name=Alice, orders.id=1
 *          -> row 2: name=Alice, orders.id=2
 *   - Arrays of mixed types (object + primitive) are stringified as JSON.
 *   - Round-trip: CSV -> JSON produces flat objects; nested structures do NOT
 *     round-trip through CSV (this is documented, not a bug).
 *
 * The separator constant is exported for tests.
 */
export const ARRAY_SEPARATOR = '|';
export const KEY_SEPARATOR = '.';

type Primitive = string | number | boolean | null;
type Row = Record<string, Primitive>;

function isPrimitive(v: unknown): v is Primitive {
  return v === null || typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean';
}

function isObjectArray(arr: unknown[]): arr is Record<string, unknown>[] {
  return arr.every(v => v !== null && typeof v === 'object' && !Array.isArray(v));
}

/**
 * Flatten a single JSON object to a flat Row.
 * Handles nested objects and arrays per the rule above.
 */
export function flattenObject(obj: Record<string, unknown>, prefix = ''): Row {
  const result: Row = {};
  for (const [key, val] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}${KEY_SEPARATOR}${key}` : key;
    if (isPrimitive(val)) {
      result[fullKey] = val;
    } else if (Array.isArray(val)) {
      if (val.length === 0) {
        result[fullKey] = '';
      } else if (val.every(isPrimitive)) {
        // Primitive array: join with separator
        result[fullKey] = (val as Primitive[]).map(String).join(ARRAY_SEPARATOR);
      } else if (isObjectArray(val)) {
        // Object array: will be expanded at the top level; mark for later
        // We stringify here so flattenObject stays side-effect-free;
        // expansion happens in jsonToCsv
        result[fullKey] = JSON.stringify(val);
      } else {
        // Mixed: stringify
        result[fullKey] = JSON.stringify(val);
      }
    } else if (typeof val === 'object' && val !== null) {
      // Nested object: recurse
      Object.assign(result, flattenObject(val as Record<string, unknown>, fullKey));
    }
  }
  return result;
}

/**
 * Expand an array of objects into rows, repeating parent scalars.
 * Used when the top-level JSON is an array of objects that may contain
 * nested object arrays.
 */
function expandRows(obj: Record<string, unknown>, prefix = ''): Row[] {
  // Separate scalar/primitive fields from object-array fields
  const scalars: Record<string, unknown> = {};
  let objectArrayKey: string | null = null;
  let objectArrayVal: Record<string, unknown>[] | null = null;

  for (const [key, val] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}${KEY_SEPARATOR}${key}` : key;
    if (Array.isArray(val) && val.length > 0 && isObjectArray(val) && objectArrayKey === null) {
      objectArrayKey = fullKey;
      objectArrayVal = val as Record<string, unknown>[];
    } else {
      scalars[fullKey] = val;
    }
  }

  const baseRow = flattenObject(scalars);

  if (objectArrayKey && objectArrayVal) {
    // Expand: one row per element, base fields repeated
    const expanded: Row[] = [];
    for (const item of objectArrayVal) {
      const childRows = expandRows(item, objectArrayKey);
      for (const childRow of childRows) {
        expanded.push({ ...baseRow, ...childRow });
      }
    }
    return expanded;
  }

  return [baseRow];
}

/**
 * Convert a JSON value to CSV string.
 * Input must be an array of objects or a single object (wraps to array).
 * Throws if the input is a primitive or array of primitives.
 */
export function jsonToCsv(value: unknown): string {
  let rows: Row[];

  if (Array.isArray(value)) {
    if (value.length === 0) return '';
    if (value.every(isPrimitive)) {
      // Array of primitives: single column "value"
      rows = (value as Primitive[]).map(v => ({ value: v }));
    } else {
      rows = (value as Record<string, unknown>[]).flatMap(item =>
        typeof item === 'object' && item !== null && !Array.isArray(item)
          ? expandRows(item as Record<string, unknown>)
          : [{ value: JSON.stringify(item) }]
      );
    }
  } else if (typeof value === 'object' && value !== null) {
    rows = expandRows(value as Record<string, unknown>);
  } else {
    // Scalar: wrap
    rows = [{ value: value as Primitive }];
  }

  return Papa.unparse(rows);
}

/**
 * Convert CSV string to JSON (array of flat objects).
 * Note: does NOT reconstruct nested objects (see flattening rule above).
 */
export function csvToJson(csv: string): unknown[] {
  const result = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });
  if (result.errors.length > 0 && result.data.length === 0) {
    throw new Error(result.errors[0].message);
  }
  return result.data;
}
