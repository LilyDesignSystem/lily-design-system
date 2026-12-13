# ProcedureRecordListItem

`<lily-procedure-record-list-item>`: one procedure in a procedure record list, with its status and when it was performed (tasks.md P28-T3, spec/healthcare-ui). Upgrades in place: it replaces itself with a real `<li class="procedure-record-list-item">`, so the list's semantics hold.

- Element: `<lily-procedure-record-list-item>`

## Usage

From the Storybook story, `components/procedure-record-list-item.stories.ts`.

```html
<lily-procedure-record-list-item
  procedure="Appendectomy"
  status="completed"
  status-label="Completed"
  performed="2018-04-22"
  performed-label="22 Apr 2018"
></lily-procedure-record-list-item>
```

## Attributes

subject-label (whose record it is, shown first), procedure, status, status-label, performed, performed-label.
