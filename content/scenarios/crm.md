# CRM and marketing

A trade fair attracted 80 contacts. Sales captured 12 leads, opened 4 opportunities and won 1. To explain those figures, follow the links between records.

## From attendance to a win

1. Marketing uses `oryh-campaign` with `campaign.manage` to identify the event and record whom it reached. Check for repeat attendees before adding members.
2. Sales uses `oryh-crm` with `crm.own` to record leads, contacts and calls. Review likely matches against [existing customers](../design/customers.md) before converting a lead.
3. When the source is known, check `campaign_id` on leads and opportunities. Record the introducer and end customer separately when they differ. A campaign member does not automatically become a deal.
4. Reopen the campaign detail. Review attributed records and won opportunities. A won amount, an invoice and cash collected belong to different stages.

## Explain a missing win

> Compare the fair's member list with attributed leads and opportunities. Show IDs for the four deals and the source of the win. Flag missing attribution or limited access. Do not change any links.

If the salesperson sees a win that marketing cannot reconcile, check date filters, ownership, read scope and campaign ID. Have the owner confirm any attribution change first.

[Follow the order](sales.md) · [Verify receipts](finance.md)
