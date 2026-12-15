# MCP

ORYH exposes a Streamable HTTP endpoint at `/mcp` on the deployment origin. Use the hosted URL only for a hosted workspace. For Claude Code and Codex, follow the [connection commands](../manual/connect-agent.md#hosted-workspace) and authorize in your browser.

## What an MCP client receives

| Protocol surface | How to use it |
|---|---|
| `prompts/list` and `prompts/get` | Find and read the applicable skill, including required checks and confirmation steps. |
| `resources/list` and `resources/read` | Retrieve the supporting reference files the skill names. |
| `tools/list` and `tools/call` | Discover operations and invoke them with structured arguments. |

The server handles JSON-RPC requests over HTTP. Tools dispatch through the same application routes as [REST](rest.md). The signed-in identity and record visibility still apply. A client that only lists tools may omit the skill instructions.

## Verify without writing

> Identify my workspace and the signed-in account. Read the relevant skill, then list one visible order with its outstanding quantity. Do not submit, approve or ship anything.

Check the workspace before continuing. If a prompt is missing, check audience, permissions and client prompt support. After changing accounts, refresh the client session and repeat the identity check. For a local skill installation, use [device authorization](../design/device-flow.md).

[Server implementation](https://github.com/AIE-enginehub/Oryh/blob/v2026.12.15.1/app/api/mcp.py)
