# api-metadata-doctor

A zero-dependency CLI that audits API docs for metadata, custom fields, and user-defined attributes.

It catches gaps around key/value limits, supported types, nested values, validation errors, delete/unset semantics, search/indexing, privacy/security, examples, webhook payloads, permissions, reserved keys, and import/export migration behavior.

## Quickstart

```bash
npx api-metadata-doctor docs/metadata.md
```

## Usage

```text
api-metadata-doctor <file.md|openapi.yaml> [--min-score 80] [--json] [--expect-fail]
```

## Checks

- metadata/custom fields feature scope
- key limits and allowed characters
- value limits and size
- supported value types
- nested object/array behavior
- validation errors
- delete/unset/merge semantics
- search/filter/indexing behavior
- privacy/security warnings
- examples
- webhook/event payload behavior
- permissions/scopes
- reserved/system keys
- migration/export behavior

## CI usage

```yaml
- name: Audit metadata docs
  run: npx api-metadata-doctor docs/metadata.md --min-score 85
```

## Examples

```bash
node bin/api-metadata-doctor.js examples/good.md --min-score 90
node bin/api-metadata-doctor.js examples/bad.md --min-score 90 --expect-fail
```

## Exit codes

| Code | Meaning |
|---:|---|
| 0 | Score met the threshold. |
| 1 | Score was below the threshold. |
| 2 | Missing file, invalid option, or unreadable file. |

## Development

```bash
npm test
npm run check
```

## License

MIT
