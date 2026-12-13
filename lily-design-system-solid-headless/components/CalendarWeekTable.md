# CalendarWeekTable

A calendar grid for a grid of the seven days of one week as day columns. A structural wrapper like CalendarTable: a `<table>` with role="grid" and data-view="week"; the consumer supplies the head, body and rows by reusing the CalendarTable* sub-elements.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name describing the period shown (e.g. "Week of 6 January 2025").
- `caption` — string, optional. Visible caption text displayed above the table.
- `children` — JSX.Element, required. CalendarTableHead, CalendarTableBody, CalendarTableFoot elements.
- `...restProps` — additional HTML attributes spread onto the `<table>`.

## Usage

```tsx
<CalendarWeekTable label="Week of 6 January 2025">
  <CalendarTableBody>...</CalendarTableBody>
</CalendarWeekTable>
```

## Keyboard

- Arrows, Home, End, Ctrl+Home, Ctrl+End, PageUp, PageDown, Enter, F2 and Escape over the cells, with one tab stop; data-consumer-keys on the root turns them off.

## Accessibility

- role="grid" identifies the table as an interactive grid widget
- aria-label provides an accessible name describing the period
- data-view="week" lets consumer CSS and JS key on the view

## Internationalization

- label and caption supply all text; locale formatting (Intl) and cell content are the consumer's concern

## References

- WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
