# CalendarTableFoot

The footer section of a CalendarTable, rendered as a `<tfoot>` element. Contains CalendarTableRow elements with summary or aggregate data cells.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. CalendarTableRow elements with footer cells.
- `...restProps` — additional HTML attributes spread onto the `<tfoot>`.

## Usage

```tsx
<CalendarTableFoot>
  <CalendarTableRow>
    <CalendarTableTD>Week Total: 5</CalendarTableTD>
  </CalendarTableRow>
</CalendarTableFoot>
```

## Keyboard

- None built-in — keyboard navigation handled at the CalendarTable grid level.

## Accessibility

- `<tfoot>` provides structural footer semantics for the table

## References

- HTML tfoot element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/tfoot
