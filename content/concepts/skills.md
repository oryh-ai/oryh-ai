# Skills and permissions

A skill tells an agent how to carry out a task. Its audience and capability requirements determine distribution. The server checks the credential again on each request, including the requested operation and record scope.

## A warehouse example

A colleague can look up stock with `inventory.read`. Adjusting a count requires `inventory.manage`. Recording a shipment uses `oryh-shipping` and `shipment.manage`. Giving someone a copy of that skill grants no authority to dispatch goods.

| Symptom | Check first |
|---|---|
| Skill missing | Active version, target audience, role, installed bundle sync or current MCP prompts |
| Authentication failed | Selected deployment, account status and credential validity |
| Request denied | Exact operation and scope, even if another step succeeded |
| Record absent | Workspace, filters, participation and read access before creating anything |

Use [the capability map](../design/capabilities-skills-api.md) to identify the required grant. For a wording change, [calibrate a skill](../customization/skills.md). For an access change, ask a [workspace administrator](../manual/administration.md).
