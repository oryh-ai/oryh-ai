# Automate approval routing

A sales manager wants to review discounts above 10%. Automate delivery of the task while leaving the decision with the named approver.

## Define and test the route

New to drivers? [Run the one-reviewer example](../concepts/flow-runner.md)
first. The conditional discount rule below needs a different driver.

> For sales quotations, compare each non-gift unit price against its list-price snapshot. Above 10% discount, assign the sales manager. At or below 10%, follow the existing route. If the price or manager is missing, stop for review. Show test cases and do not publish.

1. Read the current `approval_flow` for `builtin` / `sales_quotation`, the state machine and existing subscriptions. Verify the manager has a linked employee and approval authority. Confirm the exact rule with the owner before publishing with `workflows.publish`.
2. For a self-hosted deployment, provide an active driver with `quotation.advance`. Its instructions should read the applicable rule, check prior decisions and open tasks, and avoid duplicate assignments. Configure any additional grants needed for task assignment.
3. Use the [Flow Runner setup](../manual/operations.md#run-the-flow-runner) to configure the model, service credential and enabled subscription. The public release includes templates. Hosted driver skills are separate.
4. Test a quotation at 10%, another at 11% and one without a price. Check **Settings & automation → Flow agent** and the recipient's **To-dos**. A second run should leave a single pending task.
5. The authorized person uses `oryh-approve` to record a decision. Check **Approval log**, then verify the driver applied the allowed transition. Test a return as well as an approval.

## Stop a faulty route

Pause the affected subscription, inspect pending tasks and resolve the cause. For a parked subscription, follow the [administrator procedure](../manual/administration.md). Re-enable only after checking a single document. A linkage after approval needs its own defined action and authorized execution path.
