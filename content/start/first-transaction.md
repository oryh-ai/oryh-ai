# Your first transaction

Use the [local trial](../manual/install.md) with **Northwind Instruments** and a [connected agent](../manual/connect-agent.md). This exercise reads one invoice and saves one quotation draft. Keep sample transactions out of your real company.

## 1. Check the company and invoice

> Confirm my workspace and identity. In Northwind Instruments only, find the sales invoice titled “Cascade Q4 Calibration Supply”. Give its ID, customer, currency, original amount and outstanding balance. Read only.

A fresh trial has an invoice for **Cascade Marine Lab** for **USD 7,400**. The sales order has the same title. Check the document type and ID. If the balance differs, look for payments. If the company or access is wrong, stop.

## 2. Preview the quote

> Check that my account has a linked employee and permission to draft my own quote. Find Cascade Marine Lab and Portable Calibration Kit. Preview a quotation titled “Cascade kit trial 01” for two kits at the current list price. Show the IDs, price, currency, quantity and total. Do not save or send anything.

The sample price is USD 1,250 per unit. Two kits total **USD 2,500** before adjustments. If the price changed, investigate before proceeding. The skill is `oryh-quotation-submit` and the grant is `quotation.submit_own`.

## 3. Write once and read it back

Only after checking the preview, ask the agent to proceed.

> Check for an existing draft with this customer and title. If it exists, show it and stop. Otherwise save the reviewed quotation as one draft. Read it back by ID. Do not submit, approve or send it.

Verify the saved document has one line, quantity two, the expected total and status `draft`. With console access, compare **Business data → Business objects**. If the response timed out, search before retrying. The draft remains in the trial.

## 4. Check what changes at the approval threshold

> Compare 8% and 9% discounts on these two kits. Show the resulting totals,
> the reviewers and the effective policy and approval flow versions. Leave
> the draft untouched. Do not submit or send anything.

With the original USD 2,500 price and no other adjustments, the sample
`SALES-DISC-01` policy and quotation approval flow (both v1) give these results.

| Discount | Total | Reviewers |
|---|---:|---|
| 8% | USD 2,300 | Daniel Cho |
| 9% | USD 2,275 | Operations and finance |

The draft should still show USD 2,500. If the rules changed, check their effective versions.

[Submit two USD 100 quotes with one agent](first-workflow.md) in this same company.
The trial leaves this draft and its discount rules intact. For human decisions
and final approval, use the [multi-user lab](approval-lab.md).

Continue with [the order example](../scenarios/sales.md) or learn [what the system records](../concepts/facts.md).
