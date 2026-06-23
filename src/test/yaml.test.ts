import { describe, it, expect } from 'vitest';
import { jsonToYaml, yamlToJson } from '../lib/yaml';

describe('jsonToYaml', () => {
  it('converts a flat object', () => {
    const out = jsonToYaml({ a: 1, b: 'hello' });
    expect(out).toContain('a: 1');
    expect(out).toContain('b: hello');
  });

  it('converts nested objects', () => {
    const out = jsonToYaml({ user: { name: 'Alice', age: 30 } });
    expect(out).toContain('user:');
    expect(out).toContain('name: Alice');
  });

  it('converts arrays', () => {
    const out = jsonToYaml([1, 2, 3]);
    expect(out).toContain('- 1');
    expect(out).toContain('- 2');
  });

  it('converts null', () => {
    const out = jsonToYaml(null);
    expect(out.trim()).toBe('null');
  });

  it('round-trips a complex object', () => {
    const original = {
      name: 'test',
      values: [1, 2, 3],
      nested: { x: true, y: null },
    };
    const yaml = jsonToYaml(original);
    const back = yamlToJson(yaml);
    expect(back).toEqual(original);
  });
});

describe('yamlToJson', () => {
  it('parses basic YAML', () => {
    const r = yamlToJson('a: 1\nb: hello');
    expect(r).toEqual({ a: 1, b: 'hello' });
  });

  it('parses YAML arrays', () => {
    const r = yamlToJson('- 1\n- 2\n- 3');
    expect(r).toEqual([1, 2, 3]);
  });

  it('parses nested YAML', () => {
    const r = yamlToJson('user:\n  name: Alice\n  age: 30');
    expect(r).toEqual({ user: { name: 'Alice', age: 30 } });
  });

  it('round-trips back to JSON', () => {
    const yaml = 'items:\n  - id: 1\n    label: foo\n  - id: 2\n    label: bar\n';
    const r = yamlToJson(yaml) as { items: Array<{ id: number; label: string }> };
    expect(r.items[0].id).toBe(1);
    expect(r.items[1].label).toBe('bar');
  });
});
