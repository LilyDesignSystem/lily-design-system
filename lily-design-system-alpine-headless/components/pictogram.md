# Pictogram

An icon-based component pairing an icon with a title and description in a centered or side layout.

- HTML tag: `<figure>`
- CSS class: `pictogram`

## Markup

The markup to copy, as the package ships it.

```html
<figure
  class="pictogram"
  data-layout="centered"
  aria-label=""
>
  <div
    class="pictogram-icon"
    aria-hidden="true"
  >
    <!-- Consumer provides icon content (SVG, emoji, illustration) -->
  </div>
  <figcaption class="pictogram-caption">
    <h3 class="pictogram-heading">
      <!-- Consumer provides heading text (optional) -->
    </h3>
    <p class="pictogram-description">
      <!-- Consumer provides description text (optional) -->
    </p>
  </figcaption>
</figure>
```

## Keyboard

None (passive element)

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
