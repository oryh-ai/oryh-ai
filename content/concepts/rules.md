# Business rules

Write a rule so someone else could apply it to a borderline case. “Large discounts need approval” leaves the threshold, decision maker and effective date unspecified.

| Question | Kind | Example |
|---|---|---|
| What terms apply? | `policy` | Standard discount is at most 10%. |
| What evidence is required? | `data_rule` | Attach the reason for a larger discount. |
| Who decides? | `approval_flow` | Above 10%, route to the sales manager. |
| What follows a state change? | `linkage` | After confirmation, ask the warehouse to plan dispatch. |

## Test the boundary

> For quotes at 9%, 10% and 11%, show which require a manager. Cite the applicable rule and its version. Do not submit anything.

With the example above, only 11% exceeds the limit. If a rule says “10% or more”, the middle answer changes too. Keep those examples with the review.

A draft is inert. At each decision, read the published version for the business date and scope. Server checks still govern which states and writes are allowed. See [change a rule](../customization/rules.md) and [version selection](../design/business-rules.md).
