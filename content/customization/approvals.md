# Automate approval routing

A sales manager wants to review discounts above 10%. Automate delivery of the task while leaving the decision with the named approver.

## Define and test the route

Start with [one reviewer and your own agent](../concepts/flow-runner.md#use-your-own-agent). The discount rule below needs additional instructions for each branch.

> For sales quotations, compare each non-gift unit price against its list-price snapshot. Above 10% discount, assign the sales manager. At or below 10%, follow the existing route. If the price or manager is missing, stop for review. Show test cases and do not publish.

1. Read the current `approval_flow` for `builtin` / `sales_quotation`, the state machine and any existing automation. Verify the manager has a linked employee and approval authority. Confirm the exact rule with the owner before publishing with `workflows.publish`.
2. Ask your agent to read the rule, prior decisions and open tasks before acting. Verify its scope, including `todos.assign` for assignments and `quotation.advance` for status changes.
3. Choose one scheduler. Run your agent on your own schedule or [configure Flow Runner](../manual/operations.md#run-the-flow-runner) with a suitable driver skill, credentials, model and subscription.
4. Test a quotation at 10%, another at 11% and one without a price. Check the recipient's **To-dos**. A second run should leave a single pending task where review is required.
5. The authorized person uses `oryh-approve` to record a decision. Check **Approval log**, then verify the agent applied the allowed transition. Test a return as well as an approval.

## Stop a faulty route

Pause your scheduler or the affected subscription, inspect pending tasks and resolve the cause. For a parked subscription, follow the [administrator procedure](../manual/administration.md). Re-enable only after checking a single document. A linkage after approval needs its own defined action and authorized execution path.
