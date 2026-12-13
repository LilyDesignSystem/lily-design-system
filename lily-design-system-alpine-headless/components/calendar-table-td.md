# CalendarTableTD

A calendar table interactive grid data cell for managing dates, days, etc. `<td>`.

- HTML tag: `<td wrapped in tabletr>`
- CSS class: `calendar-table-td`

## Markup

The markup to copy, as the package ships it.

```html
<table>
  <tr>
    <td
      class="calendar-table-td"
      role="gridcell"
      aria-label="Example"
    >
      <!-- Consumer provides child content -->
    </td>
  </tr>
</table>
```

## Keyboard

none; not interactive, and any interactive children handle their own keys

## Accessibility

aria-label for accessible name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
