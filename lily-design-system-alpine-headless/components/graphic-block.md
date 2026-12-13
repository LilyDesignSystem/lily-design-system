# GraphicBlock

A wrapper for charts and graphics with title, description, notes, and ARIA description.

- HTML tag: `<figure>`
- CSS class: `graphic-block`

## Markup

The markup to copy, as the package ships it.

```html
<figure
  class="graphic-block"
  role="img"
  aria-label=""
>
  <figcaption class="graphic-block-caption">
    <!-- Consumer provides title, description, notes -->
  </figcaption>
  <div class="graphic-block-content">
    <!-- Consumer provides chart/graphic -->
  </div>
</figure>
```

## Keyboard

None (passive element)

## Accessibility

role="img", aria-label for accessible name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
