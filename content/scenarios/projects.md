# Projects and budgets

A warehouse refit is three days late. Racking must finish before inspection, but staff training can proceed independently. The project manager needs a revised schedule and a separate view of cost.

## Find what actually moves

> Compare planned dates with the frozen baseline. List successors of racking, unresolved issues, actual hours and upcoming milestones. Propose the smallest schedule change. Leave baseline and dates untouched.

Use `oryh-project` to check dependencies and milestone confirmations. Discuss changes with the owner before saving them. The server checks consistency, including dependency cycles. It does not decide which work to reschedule. Team members can contribute to their own tasks with `project.contribute`.

## Check the budget independently

> For the relevant active budget and month, compare plan, requests, commitments, actuals and payments. Identify source documents for this project and any costs outside the selected budget line. Do not sum stages together.

A single purchase can appear at multiple stages. Trace a variance back to source documents. A budget line may also cover other projects. Post any approved plan change through `oryh-budget` with its reason, then read the revised plan. An overrun requires whatever review your [approval flow](../customization/approvals.md) specifies.

Managing plans uses `budget.manage`. Reading figures needs `budget.read_all` and labor actuals also need `payroll.read`. Treat restricted amounts as unknown.
