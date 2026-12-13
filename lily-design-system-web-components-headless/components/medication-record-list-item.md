# MedicationRecordListItem

`<lily-medication-record-list-item>`: one medicine in a medication record list, with its status and when it applies (tasks.md P28-T3, spec/healthcare-ui). Upgrades in place: it replaces itself with a real `<li class="medication-record-list-item">`, so the list's semantics hold.

- Element: `<lily-medication-record-list-item>`

## Usage

From the Storybook story, `components/medication-record-list-item.stories.ts`.

```html
<lily-medication-record-list-item
  status="active"
  status-label="Active"
  effective="2025-03-03"
  effective-label="Since 3 Mar 2025"
  >ramipril 5 mg capsule, oral, once a day</lily-medication-record-list-item
>
```

## Attributes

subject-label (whose record it is, shown first), status, status-label, effective, effective-label.
