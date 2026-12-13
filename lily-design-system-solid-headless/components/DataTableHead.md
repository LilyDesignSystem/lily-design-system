# DataTableHead

The header section of a DataTable, rendered as a `<thead>` element. Contains DataTableRow elements with column header cells.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. DataTableRow elements with header cells.
- `...restProps` — additional HTML attributes spread onto the `<thead>`.

## Usage

```tsx
<DataTableHead>
  <DataTableRow>
    <th scope="col">Name</th>
    <th scope="col">Email</th>
  </DataTableRow>
</DataTableHead>
```

## Keyboard

- None built-in — keyboard navigation handled at the DataTable grid level.

## Accessibility

- `<thead>` provides structural header semantics for the table

## References

- HTML thead element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/thead
