# CalendarTable

An interactive calendar table that presents dates in a structured grid layout using a `<table>` element with role="grid". Supports an optional visible caption. Commonly used in scheduling apps, event planners, and date pickers.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name describing the calendar period (e.g. "January 2025").
- `caption` — string, optional. Visible caption text displayed above the table.
- `children` — JSX.Element, required. CalendarTableHead, CalendarTableBody, CalendarTableFoot elements.
- `...restProps` — additional HTML attributes spread onto the `<table>`.

## Usage

```tsx
<CalendarTable label="January 2025">
  <CalendarTableHead>
    <CalendarTableRow>
      <th>Sun</th>
      <th>Mon</th>
      <th>Tue</th>
      <th>Wed</th>
      <th>Thu</th>
      <th>Fri</th>
      <th>Sat</th>
    </CalendarTableRow>
  </CalendarTableHead>
  <CalendarTableBody>
    <CalendarTableRow>
      <CalendarTableTD>1</CalendarTableTD>
    </CalendarTableRow>
  </CalendarTableBody>
</CalendarTable>
```

## Keyboard

- Arrows, Home, End, Ctrl+Home, Ctrl+End, PageUp, PageDown, Enter, F2 and Escape over the cells, with one tab stop; data-consumer-keys on the root turns them off.

## Accessibility

- role="grid" identifies the table as an interactive grid widget
- aria-label provides an accessible name describing the calendar period
- `<caption>` provides a visible accessible name when the caption prop is set

## Internationalization

- The label and caption props provide all text; no hardcoded strings
- Day-of-week and date content is provided by the consumer

## References

- WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
