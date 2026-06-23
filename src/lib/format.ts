/**
 * Pretty-print JSON with configurable indent (2..8 spaces or 1 tab).
 */
export function formatJson(value: unknown, indent: number | '\t'): string {
  return JSON.stringify(value, null, indent);
}

/**
 * Minify: stringify with no whitespace.
 */
export function minifyJson(value: unknown): string {
  return JSON.stringify(value);
}
