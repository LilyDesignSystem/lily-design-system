# TableTH

A header cell within a Table, rendered as a `<th>` element. Used inside a <TableRow> within <TableHead> to label columns, or with scope="row" to label a row.

## Props

- `class` — string, optional. CSS class name.
- `colSpan` — number, optional. Number of columns this header cell spans.
- `rowSpan` — number, optional. Number of rows this header cell spans.
- `scope` — "col" | "row" | "colgroup" | "rowgroup", default "col". Header scope.
- `children` — JSX.Element, optional. Header cell content.
- `...restProps` — additional HTML attributes spread onto the `<th>`.

## References

- HTML th element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th
