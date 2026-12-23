# DataTable

An interactive data table that displays structured information in rows and columns as a grid widget. Renders a `<table>` element with `role="grid"` and an accessible label. Supports an optional visible caption. Commonly used for sortable tables, editable spreadsheets, and interactive data grids.

Compound component: use with DataTableHead, DataTableBody, DataTableFoot, DataTableRow, DataTableTH, and DataTableTD.

## Props

- `label`: string (required) -- accessible name describing the table content, applied via `aria-label`
- `caption`: string (optional) -- visible caption text displayed above the table
- `children`: ReactNode (required) -- DataTableHead, DataTableBody, DataTableFoot elements
- `...restProps`: unknown -- additional attributes spread onto the `<table>`

## Usage

```tsx
<DataTable label="User accounts">
  <DataTableHead>
    <DataTableRow>
      <DataTableTH>Name</DataTableTH>
      <DataTableTH>Email</DataTableTH>
    </DataTableRow>
  </DataTableHead>
  <DataTableBody>
    <DataTableRow>
      <DataTableTD>Alice</DataTableTD>
      <DataTableTD>alice@example.com</DataTableTD>
    </DataTableRow>
  </DataTableBody>
</DataTable>
```

## Keyboard navigation

Tab enters the grid at one cell. Mark an initial cell with `active` on DataTableTD. Moving focus changes the tab stop and leaves selection to your application.

- Arrow keys move between cells. Left and Right follow the writing direction. Hidden and inert rows are skipped.
- Home and End go to the edges of a row. Hold Ctrl or Command to reach the first or last cell in the grid.
- Page Up and Page Down move ten rows at a time.
- Enter or F2 focuses the first available control in a cell. Escape returns to the cell. A nested table keeps its own navigation.

Add `data-consumer-keys` to the grid or its container when your application supplies keyboard navigation.

## Accessibility

- `role="grid"` -- identifies the table as an interactive grid widget
- `aria-label={label}` -- provides an accessible name describing the table content
- `<caption>` -- visible accessible name when the caption prop is set

## References

- WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
