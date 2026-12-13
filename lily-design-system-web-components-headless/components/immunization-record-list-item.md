# ImmunizationRecordListItem

`<lily-immunization-record-list-item>`: one immunization in an immunization record list, with vaccine, date, dose and status (tasks.md P28-T3, spec/healthcare-ui). Upgrades in place: it replaces itself with a real `<li class="immunization-record-list-item">`, so the list's semantics hold.

- Element: `<lily-immunization-record-list-item>`

## Usage

From the Storybook story, `components/immunization-record-list-item.stories.ts`.

```html
<lily-immunization-record-list-item
  vaccine="MMR vaccine"
  occurrence="2025-09-12"
  occurrence-label="12 Sep 2025"
  dose-number-label="Dose 2 of 2"
  status="completed"
  status-label="Given"
  lot-number="AB1234"
></lily-immunization-record-list-item>
```

## Attributes

subject-label (whose record it is, shown first), vaccine, occurrence, occurrence-label, dose-number-label, status, status-label, lot-number.
