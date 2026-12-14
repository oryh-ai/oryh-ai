# Audit and accountability

A customer disputes a split delivery. Start with the order number, then reconstruct the sequence from records. A chat transcript can explain a proposal. Verify what happened against the saved documents.

## Reconstruct a decision

1. Read the original order and each line's remaining quantity. Find shipments by `sales_order_id`.
2. For each leg, compare its facility, items, tracking, current status and `stock_posted_at`. Check stock movements linked to its lines.
3. Where approval applied, look in **Workspace → Approval log** for the document, actor, decision and time. Check any subsequent task or state change separately.
4. Look up the policy in force on the decision date. Ask the operator for the version they used if it was not captured with the record. Distinguish an inferred rationale from a recorded decision.

> Build a timeline with timestamp, record ID, actor when available, quantity and evidence. Flag gaps and duplicate postings. Do not repair anything.

## Correct the right record

If a parcel moved but the acknowledgment failed, look for the existing shipment first. Correct posted movements with the applicable return or counter-document. Keep the original ID and reason. Limit any exported evidence to people entitled to see it.

See [sales fulfillment](../scenarios/sales.md) and [credential handling](../admin/security.md).
