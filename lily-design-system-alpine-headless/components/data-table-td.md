# DataTableTD

A data table interactive grid data cell for displaying and sorting tabular data `<td>`.

- HTML tag: `<td wrapped in tabletr>`
- CSS class: `data-table-td`

## Markup

The markup to copy, as the package ships it.

```html
<table>
  <tr>
    <td
      class="data-table-td"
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
