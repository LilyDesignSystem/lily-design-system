# GanttTableTbody

The body section of a GanttTable, rendered as a `<tbody>` element. Contains GanttTableTr elements with task data cells.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. GanttTableTr elements with data cells.
- `...restProps` — additional HTML attributes spread onto the `<tbody>`.

## Usage

```tsx
<GanttTableTbody>
  <GanttTableTr>
    <GanttTableTD>Design</GanttTableTD>
    <GanttTableTD>Jan 1</GanttTableTD>
  </GanttTableTr>
</GanttTableTbody>
```

## Keyboard

- None built-in — keyboard navigation handled at the GanttTable grid level.

## Accessibility

- `<tbody>` provides structural body semantics for the table

## References

- HTML tbody element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tbody
