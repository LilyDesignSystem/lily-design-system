# TableTH

A table interactive grid header cell `<th>`.

- HTML tag: `<th wrapped in tabletheadtr>`
- CSS class: `table-th`

## Markup

The markup to copy, as the package ships it.

```html
<table>
  <thead>
    <tr>
      <th
        class="table-th"
        aria-label="Example"
        scope="col"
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
