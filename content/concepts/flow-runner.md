# Flow Runner: from submission to approval

A salesperson submits a quotation and closes the chat. A reviewer approves
it tomorrow. Who picks up the work? **Flow Runner** is an optional service
that checks for eligible work and starts a fresh agent session. The agent
reconstructs progress from ORYH, not from the salesperson's conversation.

## See it in one minute

From a checkout of [public main](https://github.com/AIE-enginehub/Oryh)
with [uv](https://docs.astral.sh/uv/), run:

```bash
uv run --extra dev pytest -q -s tests/test_example_quotation_flow.py
```

The [walkthrough](https://github.com/AIE-enginehub/Oryh/blob/main/tests/test_example_quotation_flow.py)
imports the [driver skill](https://github.com/AIE-enginehub/Oryh/blob/main/examples/flow-runner/example-quotation-approval-flow/SKILL.md),
downloads its service bundle and replays its two example writes. It uses
the real dispatcher and API with a temporary SQLite database, a test reviewer
and **scripted model turns**. No Docker, keys or live workspace. This tests
the handoffs, not a model's ability to follow instructions.

| Checkpoint | Quotation | What to look for |
|---|---|---|
| No effective rule | `submitted` | No agent turn |
| First eligible pass | `submitted` | One open approval task for the named employee |
| Another poll | `submitted` | Same task; no second turn |
| The reviewer approves | `submitted` | A decision in the trail and a completed task |
| Next eligible pass | `approved` | The driver verified the decision; no message was sent to the customer |

The middle three rows have the same status. **Status tells you where the
document is in its lifecycle; the trail and open tasks tell you whose turn it is.**
A manually closed task alone is not a decision.

## What wakes the agent?

1. **Subscription.** The [dispatcher](https://github.com/AIE-enginehub/Oryh/blob/main/flow_runner/dispatcher.py)
   asks `GET /flow-subscriptions?enabled=true`. Each subscription supplies
   a document type, queue path, filter, driver name and cadence. The runner
   skips parked subscriptions and those not yet due. API paths here are
   relative to `/api/v1`; the runner does not scan database tables.
2. **Rule and queue.** It checks for an `approval_flow` in force for this
   object on the business date. It counts unassigned work with the subscription
   filter plus `without_open_todo=true`. For a standard quotation that means
   `GET /sales-quotations?status=submitted&without_open_todo=true&page=1&size=1`.
   No rule or an empty queue means no model call.
3. **Driver skill.** The runner gives Pi the selected skill, filter, count
   and batch limit. The agent requests the actual records. The skill describes
   how to read the evidence and write a result. The workspace's
   [rules](rules.md) determine who reviews (`approval_flow`), what to check
   (`data_rule`) and what should follow (`linkage`). The API enforces permissions,
   references and legal state changes.
4. **Verification.** The runner records a run, recounts the queue and checks
   for new approval records and tasks. These counts can indicate progress;
   they cannot prove the right employee was selected. Check the document,
   assignment and decision as well as `GET /flow-runs`.

The stock Compose loop checks roughly every 30 seconds between passes.
Default subscriptions are due every five minutes, with at most ten records
per turn. The example deliberately takes just one. Polling does not schedule
arbitrary daily jobs or subscribe to every database change.

## Beyond approvals: a sales order

A workspace might publish: *When an order is confirmed, prepare an outbound
shipment and ask the warehouse to arrange dispatch.* An authorized order
driver can follow that `linkage` during confirmation: create a draft via
`POST /shipments` with the order ID and lines, then give the warehouse a
task referencing that draft. A reservation needs a known stock position and
an explicit rule. A picklist identifies the positions to pick from; in the
usual flow the warehouse agent creates it. A draft is not a pick, a shipment
confirmation or a stock posting.

A linkage is **not a trigger**. An order imported directly as `confirmed`
will not by itself wake a subscription filtered to `submitted`. Before retrying
a handoff, check existing shipments and tasks for the source order. See
[one order, two warehouses](../scenarios/sales.md). The quotation example
below never creates a shipment.

## Run the skill with Pi {#run-with-pi}

Use a **new, disposable self-hosted workspace**. The example is not installed by
default and is not a production approval system. Hosted drivers are maintained
separately. A standalone service key has broad access; a skill's instructions
are not a security boundary. Use fictional data only. Pi sends context to the
model provider and may incur charges.

### 1. Prepare an empty lab

Use the public `main` checkout for the example and test; older release tags
may not contain them. Follow [installation](../manual/install.md) for the
four core services, setting `ORYH_STANDALONE_SEED_SAMPLE=false` **before
first boot**. Use a separate Compose project and a free port. Do not change
a Northwind workspace's existing discount rule to try this example.

In [workspace setup](../manual/workspace.md), create two employees: a seller
and a reviewer. Invite `reviewer@example.test` with `approval.record`,
link the reviewer employee and accept the invitation using the local console
mail backend. Keep the seller and reviewer distinct. As an administrator,
publish a single **approval flow** for `builtin` / `sales_quotation` effective
today, with no other applicable rules:

> Only reviewer@example.test reviews each quotation. Mark it approved only after their explicit approval.

### 2. Import once

Start in the checkout root. Confirm there is no existing quotation driver
or subscription. Replace the placeholder with your [workspace ID](../manual/first-boot.md).

```bash
export TENANT_ID='<workspace id from first boot>'
docker compose exec api mkdir -p /tmp/oryh-lab-driver
docker compose cp ./examples/flow-runner/example-quotation-approval-flow/. api:/tmp/oryh-lab-driver/
docker compose exec api python scripts/import_skill.py /tmp/oryh-lab-driver --tenant-id "$TENANT_ID"
docker compose exec api python scripts/sync_tenant_defaults.py
```

In **Settings & automation → Flow agent**, check `sales_quotation`,
`example-quotation-approval-flow`, `enabled=true` and `status=submitted`.
Import registers a custom skill. Sync creates **missing** default subscriptions
for matching capabilities (`quotation.advance` here); it does not replace an
existing driver. Stop if the subscription points elsewhere.

### 3. Run one pass at a time

[Configure the two private files and Pi](../manual/operations.md#run-the-flow-runner)
using the workspace's service key and your provider's model key. Set
`ORYH_RUNNER_PI_BINARY=pi` and select your model. Build the runner with
`docker compose --profile flow-runner build flow-runner` or pull the configured
prebuilt image. Leave the long-running runner stopped.

Submit a new quotation titled exactly **Flow Runner lab** for the seller
with one line (Lab kit, quantity 1, unit price 100). Use the seller's agent
or a test administrator; save a draft and submit it, not just a preview.
Keep this the only submitted quote. Run:

```bash
docker compose --profile flow-runner run --rm --no-deps flow-runner python -m flow_runner --once
```

- Check the reviewer's **To-dos** for one task. Run the same command again:
  no second task should appear.
- As the **reviewer**, use `oryh-approve` to approve that task. The API
  records the decision and completes the reviewer's task. Do not manually
  mark the task complete or use the service key to impersonate the reviewer.
- Run the command again. Verify the approval log, the task's owner and
  completion, and an `approved` quotation. The driver never sends it.
  Stop here; leave this sandbox separate from real work.

## Change the example safely

Keep the reviewer's identity in the rule, not the skill. The sample
understands one unconditional reviewer and a first submission only. For
[conditional routing](../customization/approvals.md), design another driver,
including rework, returns and a test for each branch. Give it a unique name,
the matching advance capability and a clear stop condition. Never run two
drivers against the same records.

| Symptom | Check |
|---|---|
| No run | Enabled subscription, due time, parked state, effective rule and queue filter |
| Runs, no change | `adapter=stub` only polls. Check the installed driver, model access and run error. |
| Task stays open | Check the signed-in reviewer's employee link and `approval.record`. |
| Repeated failures | Three consecutive runs without progress can park a subscription by default. Fix the cause and [clear the park](../manual/administration.md) before retrying. |

[Why a resident runner?](../writing/07-why-we-need-a-flow-runner.md) ·
[Architecture](../reference/architecture.md) ·
[Agent invocation](https://github.com/AIE-enginehub/Oryh/blob/main/flow_runner/adapter.py)
