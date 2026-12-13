# DontListItem

A discouraged-practice item in a dont-list guideline list.

- HTML tag: `<li wrapped in ol>`
- CSS class: `dont-list-item`

## Markup

The markup to copy, as the package ships it.

```html
<ol>
  <li
    class="dont-list-item"
    data-recommendation="dont"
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
