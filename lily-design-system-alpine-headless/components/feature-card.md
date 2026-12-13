# FeatureCard

A large content card with a prominent image positioned alongside or above the text.

- HTML tag: `<article>`
- CSS class: `feature-card`

## Markup

The markup to copy, as the package ships it.

```html
<article
  class="feature-card"
  data-image-position="start"
  aria-label=""
>
  <img
    class="feature-card-image"
    src=""
    alt=""
  />
  <header class="feature-card-header">
    <h3 class="feature-card-heading">
      <!-- Consumer provides heading text -->
    </h3>
  </header>
  <p class="feature-card-description">
    <!-- Consumer provides description text (optional) -->
  </p>
  <!-- Consumer provides additional content (e.g., CTAs) -->
</article>
```

## Keyboard

None (passive container; interactive children manage their own focus)

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
