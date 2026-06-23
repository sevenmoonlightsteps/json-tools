export interface ValidationResult {
  valid: boolean;
  error?: string;
  line?: number;
  col?: number;
}

/**
 * Parse and validate JSON text.
 * Returns the parsed value on success, or a structured error with line/col.
 *
 * Line/col extraction uses the position embedded in V8's SyntaxError message,
 * e.g. "... at line 3 column 7 (char 42)".
 */
export function validateJson(text: string): ValidationResult {
  if (text.trim() === '') return { valid: false, error: 'Input is empty' };
  try {
    JSON.parse(text);
    return { valid: true };
  } catch (e) {
    const msg = (e as SyntaxError).message;
    // Extract line/col from V8 message format
    const lineMatch = msg.match(/line (\d+)/i);
    const colMatch = msg.match(/column (\d+)/i);
    return {
      valid: false,
      error: msg,
      line: lineMatch ? parseInt(lineMatch[1], 10) : undefined,
      col: colMatch ? parseInt(colMatch[1], 10) : undefined,
    };
  }
}

export function parseJson(text: string): unknown {
  return JSON.parse(text);
}
