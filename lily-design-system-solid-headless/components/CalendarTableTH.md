# CalendarTableTH

A column header cell within a CalendarTable, rendered as a `<th>` element. Used inside a <CalendarTableRow> within <CalendarTableHead> to label the columns of the calendar grid (e.g. day-of-week labels).

## Props

- `class` — string, optional. CSS class name.
- `colSpan` — number, optional. Number of columns this header cell spans.
- `rowSpan` — number, optional. Number of rows this header cell spans.
- `scope` — "col" | "row" | "colgroup" | "rowgroup", default "col". Header scope.
- `children` — JSX.Element, optional. Header cell content.
- `...restProps` — additional HTML attributes spread onto the `<th>`.

## Usage

```tsx
<CalendarTableHead>
  <CalendarTableRow>
    <CalendarTableTD>Mon</CalendarTableTD>
    <CalendarTableTD>Tue</CalendarTableTD>
  </CalendarTableRow>
</CalendarTableHead>
```

## Keyboard

- None — `<th>` is not interactive.

## Accessibility

- `<th scope="col">` associates the header with its column for assistive tech

## References

- HTML th element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th
