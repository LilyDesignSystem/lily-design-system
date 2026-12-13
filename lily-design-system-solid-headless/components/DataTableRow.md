# DataTableRow

A single row within a DataTable. Renders as a `<tr>` containing DataTableTD cells or header cells. Used inside DataTableHead, DataTableBody, or DataTableFoot.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. DataTableTD cells or header cells for this row.
- `...restProps` — additional HTML attributes spread onto the `<tr>`.

## Usage

```tsx
<DataTableRow>
  <DataTableTD>Alice</DataTableTD>
  <DataTableTD>alice@example.com</DataTableTD>
</DataTableRow>
```

## Keyboard

- None built-in — keyboard navigation handled at the DataTable grid level.

## Accessibility

- `<tr>` has implicit role="row" (no explicit role needed)

## References

- HTML tr element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tr
