# Business facts

A customer ordered 12 kits. A warehouse counted 8. A carrier collected 6. Each fact has its own source and time. If the shipping rule changes tomorrow, the customer still ordered 12.

| Question | Evidence | What to avoid |
|---|---|---|
| What did the customer buy? | Order ID, product, quantity and agreed price | Changing the order to fit today's stock |
| What can we ship? | Eligible facilities, stock positions, holds and outstanding lines | Treating a warehouse count as a promise |
| What left? | Shipment, tracking details and stock posting | Treating a proposal or reservation as dispatch |
| What remains? | Per-line fulfillment from order detail | Inferring delivery from an order status alone |

## Why keep the pieces separate?

Suppose the carrier collected 6 at East and West has yet to ship. A plan for 8 + 4 still describes the intended allocation. The confirmed shipment leaves 6 outstanding. Ask the agent to re-read the order before deciding what to do next.

> Show the ordered quantity, shipments already recorded, open reservations and remainder by line. Give the source IDs. Mark anything you cannot verify.

Use [the audit guide](audit.md) to check the evidence, then see [how an agent chooses a plan](agents.md).
