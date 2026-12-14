# One order, two warehouses

When a company has one warehouse and enough stock, one confirmed order can produce one outbound shipment. Adding a second warehouse raises a decision. Can this order be split, and which location goes first?

[Watch the walkthrough](https://youtu.be/xmoYj1fPGxQ) or try the read-only exercise below. East and West are illustrative facilities. The local trial does not preconfigure this routing.

## Compare two rules on the same facts

> Simulate only. We owe 12 identical kits on one order. No previous shipments or holds. East has 8 available and West has 10. Both can ship for this store. Compare “Use a single warehouse, otherwise ask me” with “Use East first and fill the remainder from West. Ask me if the two cannot cover it.” Show the calculations. Do not write anything.

| Rule | Result | Why |
|---|---|---|
| One warehouse | Flag a shortage and create no shipments | Even the largest supply is 2 short. |
| East first, then West | Propose East 8 and West 4 | 12 − 8 = 4. West retains 6. |
| Same rule, West now has only 3 | Escalate a shortage of 1 | The rule calls for confirmation before partial fulfillment. |

A conventional implementation may need a developer to change routing configuration or code. Here the same records and shipment API support both choices. Once the facilities, permissions and agent workflow are in place, the policy owner can [change the instructions in words](../customization/rules.md).

## Move from a proposal to real records

1. Use `oryh-order-submit` to look up the order. Confirm its state permits shipping. Read `fulfilment[]` from `GET /sales-orders/{id}/detail` and work from `outstanding`, including prior shipments.
2. Check the store's `fulfilment_facilities`, priorities, stock positions and holds. If West is ineligible, stop for a decision. Physical stock alone is insufficient.
3. Ask `oryh-shipping` to preview each outbound leg with the order ID, facility, product, position and quantity. After confirmation, an authorized operator with `shipment.manage` can record separate shipments against the same order. Route each task to the appropriate warehouse through the configured workflow.
4. Record real packing, carrier and tracking details as they arrive. Once shipped, post each shipment once with `POST /shipments/{id}/post-stock`. If a request times out, check `stock_posted_at` and line results before retrying.
5. Read the order again. After both legs ship, expect 12 fulfilled and 0 outstanding. If only East shipped, expect 4 outstanding. Verify the assigned to-dos separately.

The example changes allocation. Automatic dispatch on order confirmation also requires a configured [linkage, driver and trigger](../customization/approvals.md). An instruction by itself sends no message to a warehouse.

[Trace an order](../concepts/audit.md) · [Receive a purchase](procurement.md)
