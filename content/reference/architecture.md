# Architecture

A user asks an agent to ship an order. The agent reads a skill and the applicable rules, proposes a plan and calls the API. The warehouse can verify the same records in the console.

```text
Browser ─────────────── console ─────┐
Agent ── MCP tools or REST ──────────┼── API ── PostgreSQL
Optional Flow Runner ────────────────┘
```

## Where each responsibility lives

| Component | Responsibility |
|---|---|
| Agent client | Interpret company instructions, check evidence, propose and request actions |
| Gateway | Route console, API, browser authorization and MCP traffic |
| Console | Let authorized users administer, inspect records and handle exceptions |
| API | Resolve identity, check capabilities and transitions, validate references and enforce invariants |
| PostgreSQL | Persist workspace records, versions, relationships and audit data |
| [Optional Flow Runner](../concepts/flow-runner.md) | Check subscribed queues and run a driver against the workspace's rules and records |

## Trace a request

A shipment tool call reaches the same application logic as a REST request. The warehouse policy determines allocation. The API checks the actor and linked records. Once stock is posted, a second posting for the same shipment is refused. Read back the shipment and order separately.

The [Compose deployment](../manual/install.md) uses four core services, `gateway`, `console`, `api` and `db`. [Your agent](../concepts/flow-runner.md#use-your-own-agent) runs separately, on request or on your schedule. The optional [Flow Runner](../manual/operations.md#run-the-flow-runner) provides queue polling and agent startup.

[REST API](rest.md) · [MCP](mcp.md) · [Capability map](../design/capabilities-skills-api.md)
