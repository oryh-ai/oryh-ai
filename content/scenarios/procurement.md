# Procurement and inventory

A technician requested 20 probes. Procurement ordered 20 from one vendor. The first delivery contains 12. Keep the request, purchase order and physical receipt separate.

## Before receiving

> Find the confirmed purchase order for these probes. Show vendor, order ID, line IDs, quantities ordered and received, and destination. Compare the packing slip for 12 against what is still due. Preview only.

The requester uses `oryh-purchase-submit`. The buyer uses `oryh-purchase-order` with `purchase_order.manage`. If two orders match, resolve the vendor's reference before writing.

## Receive in two deliveries

1. Check the actual quantity and product. For a stocked line, identify the facility. Free-text lines without a product can only be received without a facility.
2. After confirmation, receive 12 against the specific line through `POST /purchase-orders/{id}/receive`. Read back `received_quantity`. With no earlier receipt, 8 remain.
3. Compare the stock change at the facility. The receipt already records the movement. A freight record for this parcel must not post it again.
4. When the remaining 8 arrive, check for prior receipts before recording them. Reconcile 20 ordered, 20 received and the vendor's invoice.

Use `oryh-inventory` for counts, holds and picklists. Investigate a discrepancy before adjusting stock. Use `oryh-shipping` if goods physically return to the vendor.

[Check the vendor bill](finance.md) · [Find a skill by role](../manual/daily-use.md)
