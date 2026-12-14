# Change a shipping rule in words

Start with [the 12-kit order](../scenarios/sales.md). East can ship 8 and West 10. The operations owner wants East to have priority for one store. Use a test workspace and the actual store and facility IDs.

## 1. Find the decision

> Find the current fulfillment policy, sales order linkage and the skill that prepares shipments. Show their versions, effective dates, eligible facilities and priority. Report any conflicts. Make no changes.

If the store cannot use West, have its owner resolve the facility setup first. A change in eligibility belongs in master data. Allocation between eligible facilities belongs in the rule. Verify the driver reads that rule before expecting behavior to change.

## 2. Draft and compare

> Draft a policy for this store, effective on the agreed date. For each confirmed order, allocate only the outstanding quantity. Use available stock at East first, then West. If combined stock is insufficient, stop and ask the dispatcher. Never treat a plan as a shipment. Show the difference from the current version and wait.

Use `oryh-business-rules`. A policy draft needs `policy.manage`. Publishing needs `policy.publish`. If the change is **when to start planning**, review the sales order `linkage` with a holder of `workflows.publish`.

## 3. Test before publication

| Test | Expected proposal |
|---|---|
| 12 due, East 8, West 10 | East 8 and West 4 |
| 12 due, East 15 | One leg of 12 |
| 12 due, East 8, West 3 | Stop, short by 1 |
| 8 already shipped, East empty | Only the remaining 4 from West if available |
| Different store or earlier date | Its own applicable rule |

Compare the text in a simulation. Drafts do not participate in live decisions.

## 4. Publish and verify

After review, authorize the exact version, date and scope. Read back the previous and new effective ranges. Ask the driver for a fresh preview citing the rule code and version. Publishing alone neither reruns old orders nor schedules the agent.

To revert, publish a new version restoring the earlier wording with the intended effective date. Review any open shipments separately. [Rule lifecycle](../design/business-rules.md) · [Automate the next step](approvals.md)
