# MedicationRecordList

`<lily-medication-record-list>`: a list of a patient's medicines, whose status is never blank (tasks.md P28-T3, spec/healthcare-ui). Renders a light-DOM `<ul class="medication-record-list">`. For any status but "known", status-label is the list's one item.

- Element: `<lily-medication-record-list>`

## Usage

From the Storybook story, `components/medication-record-list.stories.ts`.

```html
<lily-medication-record-list
  status="none-known"
  status-label="No known medicines"
></lily-medication-record-list>
```

## Attributes

status (known | none-known | not-recorded | unavailable | omitted | not-applicable -> data-status), status-label, label, conflict-label (the words for a list that says none are known and holds an entry: shown instead of status-label, never both; HC-C17). A change to any of them, or to class, is shown; the entries are the app's and stay.
