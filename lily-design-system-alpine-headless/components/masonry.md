# Masonry

A masonry layout container for variable-height items.

- HTML tag: `<div>`
- CSS class: `masonry`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="masonry"
  data-columns="3"
  style="column-count: 3; column-gap: 1rem"
>
  <!-- Consumer provides masonry items; each item should have break-inside: avoid -->
</div>
```

## Keyboard

None (passive layout container)

## Accessibility

None — purely structural layout container

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
