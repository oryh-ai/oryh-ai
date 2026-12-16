# Change one sentence and route two quotations

**One login, one agent, two USD 100 quotes.** In the default Docker company,
ask your agent to submit a quote, change one sentence in the written rule,
then submit another quote for the same item. Check the actual recipients in
the console. You can stop at the two open tasks.

## 1. Connect once {#install}

[Start the prebuilt Docker trial](../manual/install.md) with a fresh database.
Keep the sample data enabled. Sign in at <http://127.0.0.1:8080/> as
`admin@oryh.local` and [change the generated password](../manual/first-boot.md).
Check that the dashboard shows **Northwind Instruments** and three business
records. Open **View sample invoice** to verify the USD 7,400 balance for
Cascade Marine Lab.

Return to the dashboard and select **Connect an agent**. [Install the bootstrap
skill](../manual/connect-agent.md) for a local client such as Codex or Claude
Code. Approve the matching device code in the browser. Ask the agent which
workspace and account it sees. Stop if they differ. Keep the same session
throughout. You need no Flow Runner or second user. Your agent may incur model charges.

## 2. Submit and route the first quote {#submit}

On the dashboard select **Copy prompt** and paste it into your agent.
**Read the prompt** shows the full instructions, including the record fields
for the agent. Review the plan before confirming. Use only fictional data.

- As the seller, your agent reads back `NW-ROUTE-1` for Trial Customer,
  one Trial kit at USD 100. Confirm submission.
- As workflow operator, the same agent checks the submission and reads
  the effective rule named `trial`. Check the proposed employee before
  confirming the assignment. The agent creates one review task and cites
  the rule code and version. **Refresh** the dashboard after
  the agent finishes. Check **Avery Reviewer · open** and expand
  **Rule cited by task** to see v1 and the task ID.

## 3. Change only the reviewer {#change}

Copy the second prompt into the same chat. Check this exact change before
confirming publication. The rule code stays `approval_flow:builtin:sales_quotation:trial`.

```diff
-For NW-ROUTE-1 and NW-ROUTE-2 only, assign one review task to Avery Reviewer (NW-004).
+For NW-ROUTE-1 and NW-ROUTE-2 only, assign one review task to Blair Backup (NW-005).
```

Refresh. **Rule in force** now shows v2. The first task still cites v1.
Leave the default approval flow and discount rule `SALES-DISC-01` unchanged.

## 4. Compare the saved facts {#evidence}

Copy the third prompt, confirm the new submission and refresh. Open each
quotation by number and compare the tasks on the dashboard.

| Quotation | Amount | Rule cited | Open review assigned to |
|---|---|---|---|
| NW-ROUTE-1 | USD 100 | trial v1 | Avery Reviewer |
| NW-ROUTE-2 | USD 100 | trial v2 | Blair Backup |

Both quotations remain `submitted`. The agent interpreted the sentence and
chose the employee. ORYH checked access and saved each quotation, submission,
rule version and assignment. The version on a task is the agent's citation.
Compare it with the actual recipient to check the decision.

Avery and Blair are employee records with no logins. Do not approve on
their behalf or send the quotes. To make a human decision and advance a
quote to approved, use the [optional multi-user lab](approval-lab.md).

## If a step looks different

- **No panel?** Use the sample administrator on a fresh v2026.12.16 trial.
  Existing volumes keep their data. Stop the old project, choose a new directory
  and set a unique `COMPOSE_PROJECT_NAME` before installing. Keep the old volume.
- **Quote exists but there is no task?** Refresh and check the quote status
  and linked tasks. Ask the agent to resume only the missing step after
  verifying the rule. Never submit a duplicate. A submission alone does
  not dispatch anything.
- **Wrong person or missing rule?** Compare the effective rule with the
  task's employee and metadata (`rule_code` and numeric `rule_version`).
  Stop if there are conflicting tasks or a different policy.

For a read-only alternative, [compare two discounts](first-transaction.md)
or [replay a scripted example](../concepts/flow-runner.md#offline-replay).
