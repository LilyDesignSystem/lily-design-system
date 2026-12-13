# GanttTableTfoot

The footer section of a GanttTable, rendered as a `<tfoot>` element. Contains GanttTableTr elements with summary or aggregate data cells.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. GanttTableTr elements with footer cells.
- `...restProps` — additional HTML attributes spread onto the `<tfoot>`.

## Usage

```tsx
<GanttTableTfoot>
  <GanttTableTr>
    <GanttTableTD>Total: 12 tasks</GanttTableTD>
  </GanttTableTr>
</GanttTableTfoot>
```

## Keyboard

- None built-in — keyboard navigation handled at the GanttTable grid level.

## Accessibility

- `<tfoot>` provides structural footer semantics for the table

## References

- HTML tfoot element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tfoot
