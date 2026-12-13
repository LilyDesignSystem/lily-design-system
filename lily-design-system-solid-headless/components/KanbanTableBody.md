# KanbanTableBody

The body section of a KanbanTable, rendered as a `<tbody>` element. Contains KanbanTableRow elements with task data cells.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. KanbanTableRow elements with data cells.
- `...restProps` — additional HTML attributes spread onto the `<tbody>`.

## Usage

```tsx
<KanbanTableBody>
  <KanbanTableRow>
    <KanbanTableTD>Task A</KanbanTableTD>
    <KanbanTableTD>Task B</KanbanTableTD>
  </KanbanTableRow>
</KanbanTableBody>
```

## Keyboard

- None built-in — keyboard navigation handled at the KanbanTable grid level.

## Accessibility

- `<tbody>` provides structural body semantics for the table

## References

- HTML tbody element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tbody
