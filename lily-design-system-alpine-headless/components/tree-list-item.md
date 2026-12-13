# TreeListItem

One item in a tree navigation list.

- HTML tag: `<li wrapped in ol>`
- CSS class: `tree-list-item`

## Markup

The markup to copy, as the package ships it.

```html
<ol role="tree">
  <li
    class="tree-list-item"
    role="treeitem"
    tabindex="-1"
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
