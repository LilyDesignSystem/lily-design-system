# Data Table Head

A data table head is the header section of a data table, wrapping one or more rows that label the columns of the table. Typically contains a single row with `<th>` elements that identify each column. It is designed to be used inside a DataTable `<table>` structure.

**Status:** stable — exercised in composed page flows under e2e and axe, beyond the per-component checks.

The component renders a `<thead>` element and passes through its children, which are expected to be DataTableRow or `<tr>` elements containing `<th>` header cells with appropriate `scope` attributes.

## Implementation Notes

- Renders as a `<thead>` element for the header section of a data table
- Children should be one or more rows with `<th scope="col">` cells labeling table columns
- Designed to be used inside a DataTable `<table>` structure
- Spreads `restProps` onto the `<thead>` element for consumer customization
- No internal state -- purely a structural wrapper

## Props

- `children`: slot (required) -- header rows containing column labels
- `...restProps`: Any additional HTML attributes passed to the `<thead>` element

## Usage

```html
<DataTable caption="User accounts">
  <DataTableHead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col">Email</th>
      <th scope="col">Role</th>
    </tr>
  </DataTableHead>
  <DataTableBody>...</DataTableBody>
</DataTable>
```

## Keyboard Interactions

None -- this component is a passive container. Navigation within the table follows standard browser behavior.

## ARIA

- Implicit `rowgroup` role from the `<thead>` element -- groups the header rows of the table

## When to Use

- Use inside DataTable to provide the `<thead>` header section with column labels.
- Use to wrap one or more rows of `<th>` elements that describe the data columns below.
- Use to enable sticky header behaviour in scrollable tables.

## When Not to Use

- Do not use outside DataTable -- use TableHead, CalendarTableHead, GanttTableThead, or KanbanTableHead for their respective table types.
- Do not use for footer summary rows -- use DataTableFoot instead.

## Headless

This headless DataTableHead component provides a semantic `<thead>` element with implicit `rowgroup` role for assistive technology. The consumer provides all visual styling including header background color, font weight, border separation from body rows, and sticky positioning.

## Styles

The consumer provides all CSS styling. The component renders with a `.data-table-head` class for targeting. No default styles are included — this is a fully headless component.

## Testing

- Verify the component renders a `<thead>` element with class `data-table-head`
- Verify pass-through attributes are applied

## Advice

- **Designers**: Make header cells visually distinct from data cells with bold text, a contrasting background, or a bottom border. Consider sticky headers for long tables.
- **Developers**: Use `<th scope="col">` for column headers within the DataTableRow children. For multi-row headers, use `scope` and `headers` attributes to maintain accessibility.

## Composition

DataTableHead is part of the DataTable composition pattern. It sits inside a DataTable and contains DataTableRow components with `<th>` header cells. The full hierarchy is DataTable > DataTableHead/DataTableBody/DataTableFoot > DataTableRow > DataTableTD.

## Related components

- `data-table` — a data table interactive grid for displaying and sorting tabular data <table>
- `data-table-body` — a data table interactive grid tbody for displaying and sorting tabular data <tbody>
- `data-table-foot` — a data table interactive grid tfoot for displaying and sorting tabular data <tfoot>
- `data-table-row` — a data table interactive grid row for displaying and sorting tabular data <tr>
- `data-table-td` — a data table interactive grid data cell for displaying and sorting tabular data <td>
- `data-table-th` — a data table interactive grid header cell for displaying and sorting tabular data <th>
- `table` — a table with rows and columns <table>

## Known limitations

Not in the Web Components catalog, by design. A custom element between a `<table>` and its sections, rows or cells
breaks the content model, and the only form that avoids it, a customized built-in element, does not work in Safari. Without a
framework, write the native element with this component's class hook, or use the HTML catalog's markup. See
[the Web Components spec](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-web-components-headless/spec/index.md).

## References

- WAI-ARIA Table Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/table/
- WAI Tutorial on Tables: https://www.w3.org/WAI/tutorials/tables/

---

Lily™ and Lily Design System™ are trademarks.
