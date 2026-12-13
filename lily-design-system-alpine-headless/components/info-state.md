# InfoState

A composition of illustration, title, description, and action for empty, error, or info states.

- HTML tag: `<section>`
- CSS class: `info-state`

## Markup

The markup to copy, as the package ships it.

```html
<section
  class="info-state"
  role="status"
  data-level="info"
  aria-label=""
>
  <!-- Optional illustration slot -->
  <div class="info-state-illustration">
    <!-- Consumer provides illustration content (SVG, image, etc.) -->
  </div>

  <!-- Required title heading -->
  <h2 class="info-state-title">
    <!-- Consumer provides title text -->
  </h2>

  <!-- Optional description -->
  <p class="info-state-description">
    <!-- Consumer provides description text -->
  </p>

  <!-- Optional action area for call-to-action buttons -->
  <div class="info-state-action">
    <!-- Consumer provides action buttons -->
  </div>
</section>
```

## Keyboard

None (passive container; nested action buttons handle their own keyboard interaction)

## Accessibility

role="status" announces state changes politely; aria-label provides the accessible name (defaults to the title)

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
