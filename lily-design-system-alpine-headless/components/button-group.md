# ButtonGroup

A wrapper that groups related buttons together.

- HTML tag: `<div>`
- CSS class: `button-group`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="button-group"
  role="group"
  aria-label=""
>
  <!-- Consumer provides related <button> elements as children -->
</div>
```

## Keyboard

None directly (focus moves through inner buttons via Tab)

## Accessibility

role="group" plus a required aria-label provides an accessible name for the group of related buttons.

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
