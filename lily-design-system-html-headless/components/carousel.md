# Carousel

A slideshow for cycling through content items.

- HTML tag: `<div>`
- CSS class: `carousel`

## Usage

```html
<div
  class="carousel"
  role="region"
  aria-label="Example"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<div
  class="carousel"
  role="region"
  aria-label=""
  aria-roledescription="carousel"
>
  <!-- Consumer provides content -->
</div>

<script>
  // Carousel behavior
  (function () {
    "use strict";
    // Carousel: consumer implements interactive behavior
    document.querySelectorAll(".carousel").forEach(function (el) {
      // Interactive behavior initialization
    });
  })();
</script>
```

## Keyboard

Tab to focus controls, Arrow Left/Right to navigate slides

## Accessibility

role="region", aria-label for accessible name
