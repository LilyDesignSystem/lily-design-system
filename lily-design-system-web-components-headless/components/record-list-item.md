# RecordListItem

`<lily-record-list-item>`: one record in a record list, with its status and last update around the consumer's content (tasks.md P28-T3, spec/healthcare-ui). Upgrades in place: it replaces itself with a real `<li class="record-list-item">`, so the list's semantics hold.

- Element: `<lily-record-list-item>`

## Usage

From the Storybook story, `components/record-list-item.stories.ts`.

```html
<lily-record-list-item
  status="final"
  status-label="Final"
  updated="2026-11-03"
  updated-label="Updated 3 Nov 2026"
  >Blood pressure 128/82 mmHg</lily-record-list-item
>
```

## Attributes

subject-label (whose record it is, shown first), status, status-label, updated, updated-label.
