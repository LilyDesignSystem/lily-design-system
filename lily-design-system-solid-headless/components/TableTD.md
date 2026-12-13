# TableTD

A data cell within a Table, rendered as a `<td>` element. Used inside a <TableRow> within <TableBody> or <TableFoot> to hold one cell of data.

## Props

- `class` — string, optional. CSS class name.
- `colSpan` — number, optional. Number of columns this cell spans.
- `rowSpan` — number, optional. Number of rows this cell spans.
- `children` — JSX.Element, optional. Cell content.
- `...restProps` — additional HTML attributes spread onto the `<td>`.

## References

- HTML td element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/td
