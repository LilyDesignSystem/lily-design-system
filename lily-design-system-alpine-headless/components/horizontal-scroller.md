# HorizontalScroller

A horizontally scrollable content container.

- HTML tag: `<div>`
- CSS class: `horizontal-scroller`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="horizontal-scroller"
  role="region"
  aria-label=""
  tabindex="0"
>
  <!-- Consumer provides content -->
</div>
```

## Keyboard

the browser's: once focused (tabindex 0), ArrowLeft/ArrowRight scroll it; Tab moves to focusable children

## Accessibility

role="region", aria-label for accessible name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
