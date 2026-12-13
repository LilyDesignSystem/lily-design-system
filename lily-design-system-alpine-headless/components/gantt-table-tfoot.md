# GanttTableTfoot

A Gantt chart table interactive grid tfoot for planning schedule visualization `<tfoot>`.

- HTML tag: `<tfoot wrapped in table>`
- CSS class: `gantt-table-tfoot`

## Markup

The markup to copy, as the package ships it.

```html
<table>
  <tfoot
    class="gantt-table-tfoot"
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
