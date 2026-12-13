# DataTableTD

A single data cell within a DataTableRow. Renders as a `<td>` with role="gridcell". Supports an active state marking the grid's single roving tab stop (tabindex="0"); it does not set aria-selected.

## Props

- `class` — string, optional. CSS class name.
- `active` — boolean, default false. Whether this cell is the roving tab stop.
- `children` — JSX.Element, required. Cell content.
- `...restProps` — additional HTML attributes spread onto the `<td>`.

## Usage

```tsx
<DataTableTD>Alice</DataTableTD>
<DataTableTD active>Bob</DataTableTD>
```

## Keyboard

- None built-in — keyboard navigation handled at the DataTable grid level.

## Accessibility

- role="gridcell" identifies the cell as part of an interactive grid
- `active` is the roving tab stop only: it never sets aria-selected, because focus is not selection (a grid with real selection passes aria-selected itself)
- Roving tabindex: tabindex="0" when active, "-1" otherwise

## References

- WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
