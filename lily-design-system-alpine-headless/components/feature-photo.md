# FeaturePhoto

A responsive photo with lazy loading and alt text validation.

- HTML tag: `<figure>`
- CSS class: `feature-photo`

## Markup

The markup to copy, as the package ships it.

```html
<figure
  class="feature-photo"
  aria-label=""
>
  <img
    class="feature-photo-image"
    src=""
    alt=""
    loading="lazy"
  />
  <figcaption class="feature-photo-caption">
    <!-- Consumer provides caption + credit -->
  </figcaption>
</figure>
```

## Keyboard

None (passive element)

## Accessibility

aria-label for accessible name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
