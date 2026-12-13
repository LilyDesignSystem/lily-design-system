# DataTableFoot

The footer section of a DataTable, rendered as a `<tfoot>` element. Contains DataTableRow elements with summary or aggregate data cells.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. DataTableRow elements with footer cells.
- `...restProps` — additional HTML attributes spread onto the `<tfoot>`.

## Usage

```tsx
<DataTableFoot>
  <DataTableRow>
    <DataTableTD>Total</DataTableTD>
    <DataTableTD>$50,000</DataTableTD>
  </DataTableRow>
</DataTableFoot>
```

## Keyboard

- None built-in — keyboard navigation handled at the DataTable grid level.

## Accessibility

- `<tfoot>` provides structural footer semantics for the table

## References

- HTML tfoot element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tfoot
