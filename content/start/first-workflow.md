# Submit a quotation with Claude Code and follow its approval

**Two quotes. Same USD 100. Different reviewers.** You'll submit a quote,
watch one task appear, approve it as the reviewer and see why the quote
hasn't changed status yet. Then change one sentence in the company's rule
and repeat. No code, driver or subscription changes between quotes.

| Person | What runs | What you'll see |
|---|---|---|
| Seller | Claude Code with `oryh-quotation-submit` | A draft, then a submission record |
| Workflow operator | **Your own agent** (recommended) **or** Flow Runner with Pi | A task for the employee named in the rule |
| Reviewer | Their own agent with `oryh-approve` | A decision and a completed task |
| Workflow operator | The same choice as before | A verified status change, never a customer email |

Want a preview before installing? [Replay the two quotes without a model key](../concepts/flow-runner.md#offline-replay).
The replay scripts the agent's decisions. The live steps below use your agent
and may incur model charges. Use fictional data only.

## 1. Start a separate lab {#install}

Use Git, Docker Compose v2+, Python 3, curl, unzip and a working Claude Code
installation on the same machine. [Other agents](../manual/connect-agent.md)
work too. Use a fresh terminal, directory and unused Compose project.
The lab uses [public main](https://github.com/AIE-enginehub/Oryh), not the
pinned Northwind trial. Its [configuration](https://github.com/AIE-enginehub/Oryh/blob/main/examples/flow-runner/lab.env)
selects an empty company, separate database volume and loopback port 18080.

```bash
git clone --depth 1 --branch main https://github.com/AIE-enginehub/Oryh.git oryh-quotation-lab
cd oryh-quotation-lab
cp examples/flow-runner/lab.env .env
docker compose up -d --build --wait
docker compose ps
```

Check that `db`, `api`, `console` and `gateway` are healthy. In a private
terminal, read the generated credentials **once**. Never paste logs, keys,
passwords or invitation links into an agent.

```bash
docker compose logs api | grep -A6 "standalone workspace created"
```

Open [the local console](http://127.0.0.1:18080/), sign in as
`admin@oryh.local` and change the password. Confirm **Quotation Lab**.
If you see Northwind or existing quotes, stop. A new `.env` won't reset
an existing volume. Keep running Compose commands in this checkout.

## 2. Connect Claude Code and prepare the people {#people}

For a **one-person simulation**, keep the Compose terminal open. Start a
second terminal in the checkout. Run this once per role, starting with
`admin`. The helper asks you to match a device code in the browser.
Sign in as that role before authorizing. Start `claude` only after it succeeds.

```bash
role=admin
mkdir -p "../oryh-lab-$role"
cd "../oryh-lab-$role"
curl -fL http://127.0.0.1:18080/api/v1/connect-skill -o oryh-connect.zip
unzip -n oryh-connect.zip -d .claude/skills
python3 .claude/skills/oryh-connect/scripts/oryh_connect.py
claude
```

Use separate [Claude Code project folders](https://code.claude.com/docs/en/skills)
to avoid mixing skill bundles. These folders are not a security boundary.
Use separate OS accounts or devices for different people. A new chat alone
does not change identity. At each role switch, check:

> Use only this project's local ORYH bundle under `.claude/skills/`. Read the
> relevant SKILL.md and use its request helper. Confirm the connected company,
> email and employee via `GET /auth/me`. Stop if this isn't Quotation Lab on
> port 18080 or the expected account. Never display credentials.

Check [the connection](../manual/connect-agent.md#check-the-connection)
in a fresh session. As administrator, ask:

> Only in Quotation Lab, use oryh-workspace-setup and oryh-access-admin.
> Preview the employees, roles and invitations below. Link each user to
> their own employee. Reuse exact matches. Stop on conflicts. Show the plan
> before creating anything. Do not grant admin or publish any rules.
>
> - Alex Seller, seller@example.test: quotation.submit_own.
> - Avery Reviewer, reviewer@example.test: approval.record.
> - Blair Backup, backup@example.test: the same reviewer role.

For **your own agent** add one more line to that request:

> Riley Router, router@example.test: todos.assign, quotation.advance,
> tenant.act_for_any_employee. This test account may advance another
> employee's quote but may not record a review.

Review and confirm the plan. Under [Team & access](../manual/workspace.md),
check roles and employee links. Open the local invitation links privately
in separate browser profiles, accept them and set passwords. No email goes out.

```bash
docker compose logs api | grep -A6 "\[oryh email\]"
```

Repeat the connection block from the checkout for `role=seller`,
`role=reviewer`, `role=backup` and, for your own agent, `role=router`.
On later visits just run `claude` from the corresponding folder.

## 3. Publish one rule and choose a driver {#choose}

**Admin → Claude Code:**

> In Quotation Lab, use oryh-business-rules. Preview one default approval_flow
> for builtin / sales_quotation, effective today. Stop if a published rule
> already applies. The entire rule is: “Only reviewer@example.test reviews each quotation. Mark it approved only after their explicit approval.”
> Wait for my confirmation, then publish and read back the code, version,
> text and effective date. Verify the reviewer is active, linked to an employee
> and has approval.record. Show their user and employee IDs.

Confirm publication. A draft doesn't count. Keep the IDs and rule version.
**Pick A or B for both quotes. Never run both on the same queue.**

### A. Your own agent (recommended)

No runner, service key, subscription or driver import. In Riley's session
give the agent [the routing steps and request format](../concepts/flow-runner.md#use-your-own-agent)
and the verified identity mapping. Do not submit another quote from that
guide. You'll ask Riley's agent to take one step at a time below.

### B. Flow Runner with Pi

Follow only [Configure workspace and model access](../manual/operations.md#run-the-flow-runner).
Put the workspace key and provider key in separate private files and add
the paths, `ORYH_RUNNER_PI_BINARY=pi`, provider and model to the lab's
`.env`. In the Compose terminal substitute the workspace **ID**, not a key:

```bash
export TENANT_ID='<workspace id from first boot>'
docker compose exec api mkdir -p /tmp/oryh-lab-driver
docker compose cp ./examples/flow-runner/example-quotation-approval-flow/. api:/tmp/oryh-lab-driver/
docker compose exec api python scripts/import_skill.py /tmp/oryh-lab-driver --tenant-id "$TENANT_ID"
docker compose exec api python scripts/sync_tenant_defaults.py
docker compose --profile flow-runner build flow-runner
```

Check **Flow agent** for one enabled `sales_quotation` subscription with
`status=submitted` and `example-quotation-approval-flow`. Keep the resident
runner off so you can inspect each step. Whenever this guide says **run
one pass**, execute:

```bash
docker compose --profile flow-runner run --rm --no-deps flow-runner python -m flow_runner --once
```

## 4. Submit through Claude Code {#submit}

**Seller → Claude Code:**

> In Quotation Lab, use oryh-quotation-submit. Check for an existing draft
> or submission for this deal first. Preview one quote titled exactly
> “Flow Runner lab” for Lab Customer, one free-text Lab kit at USD 100,
> dated today, valid for 30 days. No adjustments. Do not create master
> data, save, submit or send yet.

Check the total **USD 100**. Then:

> Save exactly one draft. Read back its ID, number, customer, item, quantity,
> total and status. Wait for my confirmation.

Only after reviewing the draft:

> Submit that draft once. Read back its status and approval history. Do not
> approve it, route it or send it to the customer.

Keep the **quotation ID** as Q1. Expect `submitted` at round 1, sequence 1
and no task yet. If it already has a task, stop and check for another driver.

## 5. See the rule turn into a task {#route}

**A — Router:** replace `<id>` with Q1. Ask:

> Inspect quotation `<id>`, its approval history, all tasks and the rule in
> force today. Quote the sentence that determines the next person. Show the
> proposed assignee, rule code and version. Do not write yet.

After verifying the proposal:

> Recheck the facts. Only for a first submission with no task or decision,
> create one approval task for the verified employee. Record the rule code
> and version, round 1 and sequence 2 in its metadata. Read back the task
> ID and owner. Do not change the quote. Stop on ambiguity.

**B — Runner:** [run one pass](#choose). The dispatcher filters submitted
quotes without open tasks. Pi follows the [driver skill](https://github.com/AIE-enginehub/Oryh/blob/main/examples/flow-runner/example-quotation-approval-flow/SKILL.md)
to read the effective rule, resolve its email to an active reviewer and
write the task. Check for `adapter=pi`; `stub` cannot route a quote.

**Both:** repeat the read-only check or run one more pass. Avery should
have **one** open task, not two. The quote is still `submitted`.
If not, [inspect the evidence](#evidence) before retrying.

## 6. Approve, then advance {#approve}

**Reviewer → Claude Code**, signed in as Avery:

> Use oryh-approve. Find my open task for quotation `<id>`. Show the quote,
> amount, rule, task ID, round and sequence. Do not decide for me.

If the person, quote and amount match, confirm:

> I approve this quotation. Record my decision once against that task.
> Read back my decision and the task. Do not change status or send anything.

The task is `completed` but the quote is **still submitted**. Now:

- **A — Router:** “Read the same quote, rule, tasks and decisions again.
  Match the reviewer, rule version, round and sequence. If the recorded
  approval satisfies the entire rule, show why and wait for my confirmation.”
  Confirm only the [status change](../concepts/flow-runner.md#use-your-own-agent)
  to `approved`. A closed task alone is insufficient.
- **B — Runner:** run one more pass. The quote is back in the queue because
  its task closed. The agent checks the decision before advancing it.

**Seller:** ask for the status by ID. Expect `approved`, not `sent`.

## 7. Change only the rule {#change}

After Q1 is approved, ask the **admin's agent**:

> For the same approval flow, preview a new version effective today,
> replacing only reviewer@example.test with backup@example.test. Verify
> the new reviewer's active user, employee and approval permission. Show
> the diff. After I confirm, publish the new version under the same code.
> Read it back. Do not edit existing tasks, skills or subscriptions.

Tell the seller's agent this is **a second independent deal**, not a retry
or revision of Q1. Repeat [steps 4–6](#submit) at the same price with the
same title. Use its new ID, Q2, and the updated verified identity mapping.
Do not tell the routing agent which person to select. Check that **Blair**
receives the task. Blair, not Avery, makes the second decision.

## 8. Prove what changed {#evidence}

Use the administrator's agent. Substitute the two real IDs:

> Read only. Compare quotes `<Q1>` and `<Q2>`. For each, show the quotation
> number, amount, task ID, assignee, rule code and version from task metadata,
> matching published text, decision actor, task status and quotation status.
> Cite the record IDs. Flag missing or duplicate records. Never infer an old
> rule from today's active version.

| Expected in a fresh lab | Q1 | Q2 |
|---|---|---|
| Amount | USD 100 | USD 100 |
| Same rule code, different version | v1 | v2 |
| Sole task owner | Avery | Blair |
| Decision recorded by | Avery's user | Blair's user |
| Task / quotation | completed / approved | completed / approved |

To check the agent's answer, read these API paths relative to `/api/v1`:

- `GET /sales-quotations/{id}/detail`: match `quotation` with `approval_records`.
- `GET /todos?entity_type=sales_quotation&entity_id={id}`: match `employee_id`,
  `metadata.rule_code` and `metadata.rule_version` to the actual task.
  `completed_by` and `approver_id` should both identify the reviewer's user.
- `GET /business-rules?entity_kind=builtin&object_type=sales_quotation`:
  match each stored code and version, including superseded versions.
  Filtering only by today's date can hide the earlier version.
- **Runner only:** `GET /flow-runs?entity_type=sales_quotation` or **Flow agent**
  shows when the runner acted. A successful run alone doesn't prove who
  received the task. External agents don't automatically write this log.

If anything differs, stop writes. Check the account, effective rule, tasks
and [runner diagnostics](../concepts/flow-runner.md#change-the-example-safely).
To pause the lab, run `docker compose stop` in the checkout. This preserves
your evidence. For ongoing use, [schedule your agent](../concepts/flow-runner.md#switch-drivers)
or [configure a resident runner](../manual/operations.md#run-the-flow-runner)
with a driver appropriate for your own rules. This lab handles one reviewer
and first submissions only.
