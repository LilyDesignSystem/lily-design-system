# KanbanTableTH

A column header cell within a KanbanTable, rendered as a `<th>` element. Used inside a <KanbanTableRow> within <KanbanTableHead> to label each workflow stage column.

## Props

- `class` — string, optional. CSS class name.
- `colSpan` — number, optional. Number of columns this header cell spans.
- `rowSpan` — number, optional. Number of rows this header cell spans.
- `scope` — "col" | "row" | "colgroup" | "rowgroup", default "col". Header scope.
- `children` — JSX.Element, optional. Header cell content.
- `...restProps` — additional HTML attributes spread onto the `<th>`.

## References

- HTML th element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th
