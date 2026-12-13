# GanttTableThead

The header section of a GanttTable, rendered as a `<thead>` element. Contains GanttTableTr elements with column headers for task names, dates, durations, or other Gantt chart metadata.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. GanttTableTr elements with header cells.
- `...restProps` — additional HTML attributes spread onto the `<thead>`.

## Usage

```tsx
<GanttTableThead>
  <GanttTableTr>
    <th>Task</th>
    <th>Start</th>
    <th>End</th>
  </GanttTableTr>
</GanttTableThead>
```

## Keyboard

- None built-in — keyboard navigation handled at the GanttTable grid level.

## Accessibility

- `<thead>` provides structural header semantics for the table

## References

- HTML thead element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/thead
