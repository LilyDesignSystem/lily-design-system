# CalendarTableRow

A single row within a CalendarTable grid. Renders as a `<tr>`, containing CalendarTableTD cells for each day in the week. Used inside CalendarTableHead, CalendarTableBody, or CalendarTableFoot.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. CalendarTableTD cells for each day in the row.
- `...restProps` — additional HTML attributes spread onto the `<tr>`.

## Usage

```tsx
<CalendarTableRow>
  <CalendarTableTD>1</CalendarTableTD>
  <CalendarTableTD>2</CalendarTableTD>
</CalendarTableRow>
```

## Keyboard

- None built-in — keyboard navigation is handled at the CalendarTable grid level.

## Accessibility

- `<tr>` has implicit role="row" within the grid (no explicit role needed)

## Internationalization

- All cell content comes through children prop; no hardcoded strings

## References

- WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
