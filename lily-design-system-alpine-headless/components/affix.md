# Affix

A wrapper that pins its content to a viewport position while the page scrolls.

- HTML tag: `<div>`
- CSS class: `affix`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="affix"
  style="position: sticky; top: 0"
  data-offset-top="0"
>
  <!-- Consumer provides the content to be pinned to the viewport -->
</div>
```

## Keyboard

None (passive layout container)

## Accessibility

None — purely structural; no role or ARIA attributes are added.

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
