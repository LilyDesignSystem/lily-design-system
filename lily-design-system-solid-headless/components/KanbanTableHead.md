# KanbanTableHead

The header section of a KanbanTable, rendered as a `<thead>` element. Contains KanbanTableRow elements with column headers for workflow stages.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. KanbanTableRow elements with header cells.
- `...restProps` — additional HTML attributes spread onto the `<thead>`.

## Usage

```tsx
<KanbanTableHead>
  <KanbanTableRow>
    <th>To Do</th>
    <th>In Progress</th>
    <th>Done</th>
  </KanbanTableRow>
</KanbanTableHead>
```

## Keyboard

- None built-in — keyboard navigation handled at the KanbanTable grid level.

## Accessibility

- `<thead>` provides structural header semantics for the table

## References

- HTML thead element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/thead
