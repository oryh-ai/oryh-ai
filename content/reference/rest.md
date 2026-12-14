# REST API

Use the contract on your running deployment. Open `/redoc` to browse operations and `/openapi.json` for request and response schemas. Paths in the design notes are relative to `/api/v1` unless explicitly prefixed.

## A read-only local check

Run this against the [loopback trial](../manual/install.md). For another machine, use its verified HTTPS origin.

```bash
base=http://127.0.0.1:8080
curl -fsS "$base/openapi.json" | python3 -c 'import json,sys; print(json.load(sys.stdin)["info"]["title"])'
```

For the next request, load a user-bound key into `ORYH_API_KEY` through your private secret manager. The shell passes the header to curl on standard input. The example prints only the workspace ID.

```bash
set +x
: "${ORYH_API_KEY:?Load a private key first}"
printf 'X-API-Key: %s\n' "$ORYH_API_KEY" | curl -fsS -H @- "$base/api/v1/tenant" |
  python3 -c 'import json,sys; print(json.load(sys.stdin)["data"]["id"])'
```

Compare `data.id` with the intended company before reading any records. Never log the header or paste it into an issue.

## Inspect one document

| Request | Check |
|---|---|
| `GET /api/v1/auth/me` | Caller identity |
| `GET /api/v1/sales-orders/{id}/detail` | Remaining quantity by line |
| `GET /api/v1/shipments?sales_order_id={id}` | Existing shipment legs |
| `GET /api/v1/business-rules?kind=policy&in_force_on=2026-07-15` | Visible policy versions on an example date |

Replace placeholders with known IDs. On 401 check credentials. On 403 check the exact grant. A 404 may reflect visibility. On 409 reload current state, and on 422 review the rejected field or constraint. After a timeout, verify the source record before retrying a write.

[Access controls](../design/capabilities-skills-api.md) · [Use MCP](mcp.md)
