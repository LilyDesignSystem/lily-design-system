# CalendarDayTable

A calendar grid for a grid of the time slots of one day: one row per slot. A structural wrapper like CalendarTable: a `<table>` with role="grid" and data-view="day"; the consumer supplies the head, body and rows by reusing the CalendarTable* sub-elements.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name describing the period shown (e.g. "Monday 6 January 2025").
- `caption` — string, optional. Visible caption text displayed above the table.
- `children` — JSX.Element, required. CalendarTableHead, CalendarTableBody, CalendarTableFoot elements.
- `...restProps` — additional HTML attributes spread onto the `<table>`.

## Usage

```tsx
<CalendarDayTable label="Monday 6 January 2025">
  <CalendarTableBody>...</CalendarTableBody>
</CalendarDayTable>
```

## Keyboard

- Arrows, Home, End, Ctrl+Home, Ctrl+End, PageUp, PageDown, Enter, F2 and Escape over the cells, with one tab stop; data-consumer-keys on the root turns them off.

## Accessibility

- role="grid" identifies the table as an interactive grid widget
- aria-label provides an accessible name describing the period
- data-view="day" lets consumer CSS and JS key on the view

## Internationalization

- label and caption supply all text; locale formatting (Intl) and cell content are the consumer's concern

## References

- WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
