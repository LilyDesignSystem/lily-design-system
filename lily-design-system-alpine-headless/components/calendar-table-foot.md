# CalendarTableFoot

A calendar table interactive grid tfoot for managing dates, days, etc. `<tfoot>`.

- HTML tag: `<tfoot wrapped in table>`
- CSS class: `calendar-table-foot`

## Markup

The markup to copy, as the package ships it.

```html
<table>
  <tfoot
    class="calendar-table-foot"
    aria-label="Example"
  >
    <!-- Consumer provides child content -->
  </tfoot>
</table>
```

## Keyboard

none; not interactive, and any interactive children handle their own keys

## Accessibility

aria-label for accessible name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
