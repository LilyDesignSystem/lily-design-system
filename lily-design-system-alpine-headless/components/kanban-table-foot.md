# KanbanTableFoot

A kanban board table interactive grid tfoot for organizing items by status `<tfoot>`.

- HTML tag: `<tfoot wrapped in table>`
- CSS class: `kanban-table-foot`

## Markup

The markup to copy, as the package ships it.

```html
<table>
  <tfoot
    class="kanban-table-foot"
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
