# RecordList

`<lily-record-list>`: a list of records from one section of a patient's record, whose status is never blank (tasks.md P28-T3, spec/healthcare-ui). Renders a light-DOM `<ul class="record-list">`. For any status but "known", status-label is the list's one item.

- Element: `<lily-record-list>`

## Usage

From the Storybook story, `components/record-list.stories.ts`.

```html
<lily-record-list
  status="none-known"
  status-label="No vital signs recorded"
></lily-record-list>
```

## Attributes

status (known | none-known | not-recorded | unavailable | omitted | not-applicable -> data-status), status-label, label, conflict-label (the words for a list that says none are known and holds an entry: shown instead of status-label, never both; HC-C17). A change to any of them, or to class, is shown; the entries are the app's and stay.
