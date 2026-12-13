# CalendarTable

A calendar table interactive grid for managing dates, days, etc. `<table>`.

- HTML tag: `<table with role="grid">`
- CSS class: `calendar-table`

## Markup

The markup to copy, as the package ships it.

```html
<table
  class="calendar-table"
  role="grid"
  aria-label=""
  x-lily-grid
>
  <!-- Consumer provides thead, tbody, tfoot -->
</table>
```

## Keyboard

arrows, Home, End, Ctrl+Home, Ctrl+End, PageUp and PageDown move between cells; one tab stop; Enter or F2 goes to the first control in a cell and Escape comes back

## Accessibility

role="grid" with required aria-label; set data-consumer-keys on the root to run your own keys

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
