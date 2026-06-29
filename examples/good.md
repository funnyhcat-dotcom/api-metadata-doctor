# Metadata and custom fields

Resources support metadata: user-defined key-value custom fields for storing integration state such as `crm_id` or `campaign`. Metadata is for non-sensitive application data.

## Limits and key format

Each resource supports up to 50 metadata keys. Keys are strings up to 40 characters and must match `[a-zA-Z0-9_.-]+`. The `sys_` prefix is reserved for internal system keys and cannot be used.

Values are strings up to 500 bytes. Supported value types are string, number, boolean, and null; values are stored as JSON-compatible metadata. Nested objects and arrays are not supported; keep metadata flat or encode your own JSON string.

## Create and update examples

```bash
curl -X PATCH https://api.example.com/v1/customers/cus_123 \
  -H 'Authorization: Bearer TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"metadata":{"crm_id":"sf_123","vip":true,"score":42}}'
```

Response:

```json
{
  "id": "cus_123",
  "metadata": {
    "crm_id": "sf_123",
    "vip": true,
    "score": 42
  }
}
```

## Merge, replace, and delete semantics

PATCH merges metadata keys by default. Set a key to `null` to unset/remove that key. Send `metadata: {}` to keep existing metadata unchanged; use `clear_metadata: true` to delete all metadata.

## Search and indexing

Metadata is not searchable by default. Up to 5 indexed keys can be enabled for filtering with `metadata[crm_id]=sf_123`. Index changes may take 60 seconds to apply.

## Privacy and security

Do not store PII, secrets, passwords, access tokens, or payment data in metadata. Metadata may appear in webhook/event payloads, audit logs, exports, and support tooling. Sensitive values should be redacted or stored in your own encrypted system.

## Permissions and webhooks

`metadata:read` is required to read metadata and `metadata:write` is required to modify it. `customer.updated` events include changed metadata keys.

## Validation errors

```json
{
  "error": {
    "code": "invalid_metadata",
    "message": "metadata key sys_owner uses a reserved prefix",
    "field": "metadata.sys_owner"
  }
}
```

## Migration and exports

Bulk import/export includes metadata. Backfill metadata with the bulk update API for large migrations.
