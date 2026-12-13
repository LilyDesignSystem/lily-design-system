# GanttTableTH

A column header cell within a GanttTable, rendered as a `<th>` element. Used inside a <GanttTableTr> within <GanttTableThead> to label the time period columns of the Gantt grid.

## Props

- `class` — string, optional. CSS class name.
- `colSpan` — number, optional. Number of columns this header cell spans.
- `rowSpan` — number, optional. Number of rows this header cell spans.
- `scope` — "col" | "row" | "colgroup" | "rowgroup", default "col". Header scope.
- `children` — JSX.Element, optional. Header cell content.
- `...restProps` — additional HTML attributes spread onto the `<th>`.

## References

- HTML th element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th
