# Finance and accounting

A customer pays USD 600 against a USD 1,000 invoice. The bank, settlement records and general ledger answer three different questions.

| Question | Evidence | Skill |
|---|---|---|
| Did money arrive? | Bank statement and matched payment | `oryh-treasury` |
| Which invoice did it settle? | Payment application for 600, leaving 400 open | `oryh-receivables` |
| Did it reach the books? | Posted, balanced entries linked to the source | `oryh-ledger` |
| Where does it appear? | Statements for the same period and currency | `oryh-financial-statements` |

## Check before posting

> Read the invoice and payment by ID. Reconcile original amount, credits, applications and open balance. Find linked journal entries and missing coverage. Do not create a payment, application or journal.

The 400 result assumes no other credits or applications. A bank match alone cannot settle an invoice. Issuing the invoice or recording payment does not automatically post a journal.

For a vendor bill, use `oryh-payables` to compare the purchase order, actual receipts and invoice lines. Escalate a mismatch such as 20 billed against 12 received, citing the [receipt](procurement.md).

## Close with evidence

Have the accountant review the posting policy and chart of accounts. Check for a prior posting, approve the proposed debits and credits, then verify the posted source and trial balance. Resolve uncovered events before closing. Reading requires `ledger.read`, posting `ledger.post` and closing `period.close`.

[Settlement details](../design/receivables-payables.md) · [Customer account balances](../design/billing-accounts.md)
