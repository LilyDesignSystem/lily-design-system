# AllergyRecordListItem

`<lily-allergy-record-list-item>`: one allergy or intolerance in an allergy record list, with substance, reaction, severity, criticality and status (tasks.md P28-T3, spec/healthcare-ui). Upgrades in place: it replaces itself with a real `<li class="allergy-record-list-item">`, so the list's semantics hold.

- Element: `<lily-allergy-record-list-item>`

## Usage

From the Storybook story, `components/allergy-record-list-item.stories.ts`.

```html
<lily-allergy-record-list-item
  substance="Penicillin"
  reaction="Anaphylaxis"
  severity="severe"
  severity-label="Severe"
  criticality="high"
  criticality-label="High risk"
  clinical-status="active"
  clinical-status-label="Active"
  verification-status="confirmed"
  verification-status-label="Confirmed"
  type-label="Allergy"
  category-label="Medication"
  updated="2026-11-03"
  updated-label="Updated 3 Nov 2026"
></lily-allergy-record-list-item>
```

## Attributes

subject-label (whose record it is, shown first), substance, reaction, severity, severity-label, criticality, criticality-label, clinical-status, clinical-status-label, verification-status, verification-status-label, type-label, category-label, updated, updated-label.
