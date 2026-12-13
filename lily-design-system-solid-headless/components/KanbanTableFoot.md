# KanbanTableFoot

The footer section of a KanbanTable, rendered as a `<tfoot>` element. Contains KanbanTableRow elements with summary or aggregate data cells.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. KanbanTableRow elements with footer cells.
- `...restProps` — additional HTML attributes spread onto the `<tfoot>`.

## Usage

```tsx
<KanbanTableFoot>
  <KanbanTableRow>
    <KanbanTableTD>Total: 3</KanbanTableTD>
    <KanbanTableTD>Total: 5</KanbanTableTD>
  </KanbanTableRow>
</KanbanTableFoot>
```

## Keyboard

- None built-in — keyboard navigation handled at the KanbanTable grid level.

## Accessibility

- `<tfoot>` provides structural footer semantics for the table

## References

- HTML tfoot element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tfoot
