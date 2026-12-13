# Sonner

A toast notification manager.

- HTML tag: `<div>`
- CSS class: `sonner`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="sonner"
  role="region"
  aria-live="polite"
  aria-label=""
>
  <!-- Consumer provides the toast elements -->
</div>
```

## Keyboard

none: a live region

## Accessibility

role="region" with aria-label and aria-live="polite"; the consumer provides the toasts and owns their lifecycle

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
