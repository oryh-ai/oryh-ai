# Define a custom object type

A field team needs a site survey with a location and a count of doors. First check existing collections. Keep customers, products and orders in their built-in collections so other workflows can reference them.

## Define the smallest useful record

In **Settings & automation → Object types**, have an authorized administrator review `site_survey`. This example is the field schema only. Supply the name and lifecycle separately.

```json
{
  "type": "object",
  "required": ["site", "door_count"],
  "properties": {
    "site": {"type": "string", "minLength": 1},
    "door_count": {"type": "integer", "minimum": 0}
  }
}
```

> Propose a lifecycle for draft, submitted and reviewed surveys. Allow corrections before review. Show allowed transitions, who can make them and what happens to existing records. Wait before saving.

The schema constrains values. A `data_rule` can describe when a photograph is required. An `approval_flow` can specify the reviewer. Check the saved definition with `GET /object-type-definitions?object_type=site_survey`.

## Test a valid and invalid case

Use a test workspace. With `business_object.write:site_survey`, ask `oryh-business-object` to preview one survey for Dock A with three doors. Confirm one draft, read it back, then check that a negative count fails validation in the test workspace. Check the intended reader's `business_object.read:site_survey` separately.

Use `oryh-business-object-summary` for a weekly summary within the reader's scope. Test existing records before tightening a schema or removing a state.

[Control access](../concepts/skills.md) · [Route a review](approvals.md)
