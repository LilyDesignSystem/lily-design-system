# DataTableBody

The body section of a DataTable, rendered as a `<tbody>` element. Contains DataTableRow elements with data cells.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. DataTableRow elements with data cells.
- `...restProps` — additional HTML attributes spread onto the `<tbody>`.

## Usage

```tsx
<DataTableBody>
  <DataTableRow>
    <DataTableTD>Alice</DataTableTD>
    <DataTableTD>alice@example.com</DataTableTD>
  </DataTableRow>
</DataTableBody>
```

## Keyboard

- None built-in — keyboard navigation handled at the DataTable grid level.

## Accessibility

- `<tbody>` provides structural body semantics for the table

## References

- HTML tbody element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tbody
