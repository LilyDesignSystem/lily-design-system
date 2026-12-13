# TaskListItem

One task item with a checkbox and label.

- HTML tag: `<li wrapped in ol>`
- CSS class: `task-list-item`

## Markup

The markup to copy, as the package ships it.

```html
<ol>
  <li
    class="task-list-item"
    data-checked="false"
    aria-label="Example"
  >
    <!-- Consumer provides child content -->
  </li>
</ol>
```

## Keyboard

none; not interactive, and any interactive children handle their own keys

## Accessibility

aria-label for accessible name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
