# ProblemRecordListItem

`<lily-problem-record-list-item>`: one problem or condition in a problem record list, with its clinical and verification status, severity, onset and resolution (tasks.md P28-T3, spec/healthcare-ui). Upgrades in place: it replaces itself with a real `<li class="problem-record-list-item">`, so the list's semantics hold.

- Element: `<lily-problem-record-list-item>`

## Usage

From the Storybook story, `components/problem-record-list-item.stories.ts`.

```html
<lily-problem-record-list-item
  condition="Type 2 diabetes"
  clinical-status="active"
  clinical-status-label="Active"
  verification-status="confirmed"
  verification-status-label="Confirmed"
  severity-label="Moderate"
  onset="2019-06-01"
  onset-label="Since June 2019"
  abatement="2024-01-15"
  abatement-label="Resolved 15 Jan 2024"
></lily-problem-record-list-item>
```

## Attributes

subject-label (whose record it is, shown first), condition, clinical-status, clinical-status-label, verification-status, verification-status-label, severity-label, onset, onset-label, abatement, abatement-label.
