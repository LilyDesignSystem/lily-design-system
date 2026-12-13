# DataTableTH

A data table interactive grid header cell for displaying and sorting tabular data `<th>`.

- HTML tag: `<th wrapped in tabletheadtr>`
- CSS class: `data-table-th`

## Markup

The markup to copy, as the package ships it.

```html
<table>
  <thead>
    <tr>
      <th
        class="data-table-th"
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
