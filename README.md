# json-tools

A self-contained, client-side JSON utility web app. No server. No data leaves your browser.

## Features

- **Format / Validate** - pretty-print with configurable indent (2/4/8 spaces or tab), minify, validate with error message and line/col when available
- **Convert** - JSON to/from CSV, JSON to/from YAML
- **Query** - JSONPath (`$.store.books[*].title`) or simple dot-path (`store.books.0.title`) with live results
- **Tree View** - collapsible node tree of the parsed JSON
- Copy-to-clipboard and download for every output panel
- File upload for the input editor
- Dark theme, two-pane responsive layout

## Library choices

| Library | Version | Why |
|---------|---------|-----|
| `js-yaml` | ^4.2 | Actively maintained YAML 1.2 parser/dumper; zero deps; battle-tested |
| `papaparse` | ^5.5 | De-facto standard CSV library; handles quoting/escaping edge cases correctly |
| `jsonpath-plus` | ^10 | Full JSONPath spec including filter expressions; well-maintained fork of jsonpath |

## Nested JSON to CSV flattening rule

**Rule: dot-path flattening with array type dispatch**

- Nested objects are flattened with `.` as the key separator.
  `{ a: { b: 1 } }` becomes column `a.b = 1`.
- Arrays of primitives are joined with `|` into a single cell.
  `{ tags: ["x","y"] }` becomes column `tags = x|y`.
- Arrays of objects are expanded as rows, with parent scalar fields repeated on each row.
  `{ name:"Alice", orders:[{id:1},{id:2}] }` produces two rows, both with `name=Alice`.
  Only the first object-array field per object triggers expansion (others are JSON-stringified).
- Empty arrays become an empty string cell.
- Mixed-type arrays (objects + primitives) are JSON-stringified.

**Round-trip note:** CSV to JSON produces flat objects. Nested structure is NOT reconstructed from dot-path columns. This is documented behavior, not a bug - CSV is inherently flat.

## Getting started

```bash
npm install
npm run dev      # dev server
npm run build    # production build (dist/)
npm test         # vitest unit tests
```

## Cloudflare Pages deploy

```bash
# Build first
npm run build

# Deploy via wrangler
npx wrangler pages deploy dist --project-name json-tools
```

The `wrangler.toml` sets `pages_build_output_dir = "dist"`. The `public/_headers` file sets security headers and immutable caching for hashed assets.

For CI, connect the repo to Cloudflare Pages and set build command `npm run build`, output dir `dist`.

---

Built by [Gabriel Geronimo](https://github.com/sevenmoonlightsteps) - senior full-stack & applied-AI developer. More tools and live demos at [aurealis.ca](https://aurealis.ca).
