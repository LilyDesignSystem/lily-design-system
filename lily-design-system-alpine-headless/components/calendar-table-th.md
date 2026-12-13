# CalendarTableTH

A calendar table interactive grid header cell for managing dates, days, etc. `<th>`.

- HTML tag: `<th wrapped in tabletheadtr>`
- CSS class: `calendar-table-th`

## Markup

The markup to copy, as the package ships it.

```html
<table>
  <thead>
    <tr>
      <th
        class="calendar-table-th"
        aria-label="Example"
      >
        <!-- Consumer provides child content -->
      </th>
    </tr>
  </thead>
</table>
```

## Keyboard

none; not interactive, and any interactive children handle their own keys

## Accessibility

aria-label for accessible name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
