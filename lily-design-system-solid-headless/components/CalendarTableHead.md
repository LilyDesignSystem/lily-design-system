# CalendarTableHead

The header section of a CalendarTable, rendered as a `<thead>` element. Contains CalendarTableRow elements with day-of-week column headers.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. CalendarTableRow elements with header cells.
- `...restProps` — additional HTML attributes spread onto the `<thead>`.

## Usage

```tsx
<CalendarTableHead>
  <CalendarTableRow>
    <th>Sun</th>
    <th>Mon</th>
    <th>Tue</th>
  </CalendarTableRow>
</CalendarTableHead>
```

## Keyboard

- None built-in — keyboard navigation handled at the CalendarTable grid level.

## Accessibility

- `<thead>` provides structural header semantics for the table

## References

- HTML thead element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/thead
