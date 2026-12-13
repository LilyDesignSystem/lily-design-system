# IconButton

A button containing only an icon with a required accessible label.

- HTML tag: `<button>`
- CSS class: `icon-button`

## Markup

The markup to copy, as the package ships it.

```html
<button
  class="icon-button"
  type="button"
  aria-label=""
>
  <!-- Consumer provides icon content (SVG, emoji, or glyph) -->
</button>
```

## Keyboard

Tab to focus, Enter or Space to activate (native `<button>` behavior)

## Accessibility

aria-label is REQUIRED — provides the entire accessible name for an icon-only button. aria-pressed is set when the button is a toggle.

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
