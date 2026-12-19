# Change one sentence and route two quotations

**One login, one agent, two USD 100 quotes.** In the default Docker company,
ask your agent to submit a quote, change one sentence in the written rule,
then submit another quote for the same item. Ask the agent to read back the saved
recipients and the rule version on each task. You can stop at the two open tasks.

## 1. Connect once {#install}

[Start a fresh Docker trial](../manual/install.md) with sample data enabled.
Already seen the invoice in chat? [Submit the first quote](#submit) in that conversation.

**Open your local agent** (for example, Codex or Claude Code) on the same
computer as Docker. Paste this into a new chat. You can leave the browser
closed until your agent gives you a device link.

```text
Connect to my ORYH workspace at http://127.0.0.1:8080. Follow http://127.0.0.1:8080/connect.md to install the skills and show me the device link and code for approval. Then verify my workspace and account and show one outstanding sales invoice if visible. Do not change business data.
```

Your agent reads `/connect.md`, downloads the connector and shows you a
device link and short code. When the link appears, read the generated
password privately in the terminal where you started Compose.

```bash
docker compose logs --no-log-prefix api | awk '/^[[:space:]]*password:/ {print $2}'
```

Open the agent's link yourself. Sign in as `admin@oryh.local`, check the
account, device name and code, and select **Authorize**. Keep passwords,
keys and logs out of chat.

**Return to your agent.** In a fresh trial it should report **Northwind
Instruments**, invoice `INV-000001` and **USD 7,400** outstanding for
**Cascade Marine Lab**. No business records have changed.

[Change the generated password](../manual/first-boot.md) after your first sign-in.
If the workspace or account differs, stop and [check the connection](../manual/connect-agent.md).
You need one agent and one account. No Flow Runner is required. Your model provider may charge for usage.

## 2. Submit and route the first quote {#submit}

Paste this in the same chat. Confirm the submission and the assignment separately.

```text
Work only in my local Northwind Instruments trial. Prepare quote NW-ROUTE-1 for Trial Customer with one Trial kit at USD 100. Stop if the quote exists. Ask me before submitting. Then read the effective trial quotation approval rule and look up the reviewer. Confirm the assignment with me before creating one review task citing the rule code and version. Read back its recipient, status and rule version. Do not approve or send the quote.
```

The saved task should belong to **Avery Reviewer**, with status `open` and rule `trial` v1.

## 3. Change only the reviewer {#change}

```text
In the trial quotation approval rule only, replace Avery Reviewer (NW-004) with Blair Backup (NW-005). Show me the one-line change before I confirm publication of v2. Check that the first task still belongs to Avery.
```

Check the proposed edit before confirming publication. The rule code stays `approval_flow:builtin:sales_quotation:trial`.

```diff
-For NW-ROUTE-1 and NW-ROUTE-2 only, assign one review task to Avery Reviewer (NW-004).
+For NW-ROUTE-1 and NW-ROUTE-2 only, assign one review task to Blair Backup (NW-005).
```

Ask the agent to confirm that v2 is in force. The first task still cites v1.
Leave the default approval flow and discount rule `SALES-DISC-01` unchanged.

## 4. Compare the saved facts {#evidence}

```text
Prepare NW-ROUTE-2 with the same customer, item and price. Use the same duplicate checks and confirmations. Read the effective trial rule again before assigning the task. Read back both quotes and their saved tasks. Compare amounts, recipients, statuses and cited rule versions side by side. Do not approve or send either quote.
```

Compare the agent's readback with the table. To inspect the records yourself,
select **Refresh** on the dashboard and expand **Rule cited by task** for each quote.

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

- **No panel?** Check that the agent is using the sample administrator on a fresh v2026.12.19 trial.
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
