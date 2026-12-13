# CalendarTableBody

The body section of a CalendarTable, rendered as a `<tbody>` element. Contains CalendarTableRow elements with day data cells.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. CalendarTableRow elements with data cells.
- `...restProps` — additional HTML attributes spread onto the `<tbody>`.

## Usage

```tsx
<CalendarTableBody>
  <CalendarTableRow>
    <CalendarTableTD>1</CalendarTableTD>
    <CalendarTableTD>2</CalendarTableTD>
  </CalendarTableRow>
</CalendarTableBody>
```

## Keyboard

- None built-in — keyboard navigation handled at the CalendarTable grid level.

## Accessibility

- `<tbody>` provides structural body semantics for the table

## References

- HTML tbody element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tbody
