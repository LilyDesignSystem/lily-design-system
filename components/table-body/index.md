# Table Body

TableBody is a headless component that renders a `<tbody>` element within a table. It groups the main data rows of the table.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

Use this component within a Table to define the body section containing data rows.

## Implementation Notes

- Renders a `<tbody>` element for table body group semantics
- Accepts `className` for CSS class targeting
- Spreads `restProps` onto the `<tbody>` element for consumer customization

## Props

- `className`: string (default: `""`) -- CSS class name for the body group
- `children`: slot (required) -- data rows, typically TableRow components
- `...restProps`: unknown -- additional attributes spread onto the `<tbody>` element

## Usage

```svelte
<Table label="Users">
  <TableBody>
    <TableRow>
      <TableTD>Alice</TableTD>
      <TableTD>alice@example.com</TableTD>
    </TableRow>
  </TableBody>
</Table>
```

## Keyboard Interactions

Standard table keyboard interactions.

## ARIA

No additional ARIA attributes. Body semantics are provided by the `<tbody>` element.

## When to Use

- Use inside Table to wrap the data rows that contain the main table content
- Use to separate data rows from header rows (TableHead) and footer rows (TableFoot)
- Use to enable screen readers to distinguish between header and data sections

## When Not to Use

- Do not use outside of a Table -- use DataTableBody for DataTable or CalendarTableBody for CalendarTable
- Do not use for header rows -- use TableHead instead

## Headless

This headless component renders a `<tbody>` element. The consumer provides all visual styling.

## Styles

The consumer provides all CSS styling. The component renders with a `.table-body` class for targeting.

## Testing

- Verify the component renders a `<tbody>` element
- Verify children content is rendered
- Verify pass-through attributes are applied

## Composition

TableBody is a child of Table, following the Table pattern: Table > TableHead/TableBody/TableFoot > TableRow > TableTD.

## Related components

- `table` — a table with rows and columns <table>
- `table-foot` — a table interactive grid tfoot <tfoot>
- `table-head` — a table interactive grid thead <thead>
- `table-row` — a table interactive grid row <tr>
- `table-td` — a table interactive grid data cell <td>
- `table-th` — a table interactive grid column <th>

## Known limitations

Not in the Web Components catalog, by design. A custom element between a `<table>` and its sections, rows or cells
breaks the content model, and the only form that avoids it, a customized built-in element, does not work in Safari. Without a
framework, write the native element with this component's class hook, or use the HTML catalog's markup. See
[the Web Components spec](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-web-components-headless/spec/index.md).

## References

- MDN tbody element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tbody

---

Lily™ and Lily Design System™ are trademarks.
