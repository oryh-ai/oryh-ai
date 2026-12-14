# Customize a skill

A team wants the morning briefing to show only title, due date and status. That is a presentation preference. Keep the shipped `oryh-my-work` skill and add workspace calibration.

## Try a narrow change

1. Ask `oryh-skill-author` to read the current skill, audience and calibration. Save the prior wording and one sample answer.
2. Preview the complete revised calibration, preserving unrelated instructions. With `skills.manage`, the administrator can update `calibration` on `PATCH /skills/{ref}` after approval.

> In the morning summary, show title, due date and status only. Do not expand linked records. Group overdue work first. Open details only when asked and permitted.

3. Use `oryh-skill-sync` for local copies and start a fresh session. For MCP, retrieve the current prompt. Check both an empty queue and a queue with overdue items.
4. Compare the output against the original. Restore the previous calibration and refresh clients if necessary.

## When a different change is needed

- A policy such as an expense limit belongs in [business rules](rules.md). For direct reimbursement, reconcile the expense `linkage` and `oryh-payables` instructions before processing claims.
- A new multi-step job may need a workspace skill. Specify its inputs, read checks, confirmation, write steps, read-back and stop conditions. Configure the minimum capability and intended audience separately. Test with a non-admin user.
- A forbidden operation remains forbidden. A new state needs an [object definition](objects.md). Exact calculations may require a tested tool.

[Check actual grants](../design/capabilities-skills-api.md)
