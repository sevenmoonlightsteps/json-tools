import yaml from 'js-yaml';

/**
 * Convert a JSON value to YAML string.
 */
export function jsonToYaml(value: unknown): string {
  return yaml.dump(value, { indent: 2, lineWidth: -1, noRefs: true });
}

/**
 * Parse YAML string to a JSON-compatible value.
 * js-yaml returns plain JS objects (no special YAML types by default with JSON_SCHEMA).
 */
export function yamlToJson(text: string): unknown {
  return yaml.load(text, { schema: yaml.DEFAULT_SCHEMA });
}
