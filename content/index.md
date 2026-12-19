---
hide:
  - navigation
---

# ORYH

**Software records business facts. Your agent applies the business rules.**

ORYH is an open-source ERP and CRM. Tell your agent how your company works. ORYH checks permissions, keeps the records and makes each decision traceable to the documents it affected.

Once Docker is running, open your local agent and paste the connection prompt from the installation guide. Ask it to check an invoice, then change one sentence in a rule and see who gets the next quote.

[Start Docker and connect your agent](manual/install.md){ .md-button .md-button--primary }
[Run your first workflow](start/first-workflow.md){ .md-button }
[Connect an agent](manual/connect-agent.md){ .md-button }

<a id="running-it-yourself"></a>

## Start here

<div class="grid cards" markdown>

-   **Change one sentence with one agent**

    Use the default Docker company. Route two USD 100 quotes and compare the rule and reviewer on each task.

    [Compare the tasks →](start/first-workflow.md) · [Replay without keys](concepts/flow-runner.md#offline-replay)

-   **Explore the sample company**

    Check an open invoice in a fictional company. Preview a quotation and save it as a draft.

    [Your first transaction →](start/first-transaction.md)

-   **Change how an order ships**

    An order needs 12 units. East has 8, West has 10. One sentence changes a shortage warning into two proposed shipments of 8 and 4.

    [Follow the order →](scenarios/sales.md) · [Watch the demo](https://youtu.be/xmoYj1fPGxQ)

-   **Adapt a workflow**

    Decide when to publish a rule, change a skill, add an object or automate an approval.

    [Change a rule →](customization/rules.md) · [Use your own agent](concepts/flow-runner.md#use-your-own-agent) · [Route an approval](customization/approvals.md)

-   **Run your own workspace**

    Start empty, invite your team and check the permissions a person and their agent share.

    [Set up a company →](manual/workspace.md) · [Secure access](admin/security.md)

</div>

## Try a read-only question

> Which workspace am I in? Show one open sales invoice, its customer and outstanding amount. If none is visible, say so. Change nothing.

You can double-check the answer against the saved invoice in the console. Learn [what counts as a fact](concepts/facts.md), [how the agent decides](concepts/agents.md) and [how to check its work](concepts/audit.md).

## Design notes

The guides cover the [v2026.12.19 public release](https://github.com/AIE-enginehub/Oryh/releases/tag/v2026.12.19) and identify hosted differences. Explore [architecture](reference/architecture.md), [REST](reference/rest.md), [MCP](reference/mcp.md), [rule versions](design/business-rules.md) or the [source](https://github.com/AIE-enginehub/Oryh).

<a id="ontology-essays"></a>
<a id="fde-essays"></a>

## Writing

[Browse the articles](writing/index.md) on enterprise software, [ontology](writing/index.md#ontology-essays) and [forward-deployed engineers](writing/index.md#fde-essays).
