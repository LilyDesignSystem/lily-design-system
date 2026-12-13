# KanbanTableTD

Kanban board table interactive grid data cell for organizing items by status `<td>`.

- HTML tag: `<td wrapped in tabletr>`
- CSS class: `kanban-table-td`

## Markup

The markup to copy, as the package ships it.

```html
<table>
  <tr>
    <td
      class="kanban-table-td"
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
