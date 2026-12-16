# How an agent decides

A general-purpose agent such as Claude Code or Codex can work with ORYH. The same client can help a salesperson prepare a quotation and help a warehouse operator plan dispatch. Each person signs in with their own account.

## A decision you can inspect

1. **Read** the order, remaining units, eligible facilities and available positions. Ask which records the agent could see.
2. **Find the rule** for this store and date. Check its source, version and exceptions. If two rules disagree, ask the owner to decide.
3. **Propose** an allocation and give the reason for each line. A proposed leg changes no stock.
4. **Act** within the authorized scope. Review the preview before an interactive write. The server validates the caller, references and transition.
5. **Verify** by retrieving the new records. If the request timed out, search by source before trying again.

## Who acts next?

[Your own agent](flow-runner.md#use-your-own-agent) can pick up the next step when asked or on your schedule. Flow Runner is an optional way to check the queue and start an agent. Publishing text alone does not start a watcher. A warehouse still confirms the physical handoff.

Try the [warehouse example](../scenarios/sales.md), then see [which rules the agent reads](rules.md) and [what its identity allows](skills.md).
