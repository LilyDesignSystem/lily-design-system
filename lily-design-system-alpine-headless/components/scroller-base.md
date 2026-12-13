# ScrollerBase

A low-level scroll position tracking primitive for scrollytelling.

- HTML tag: `<div>`
- CSS class: `scroller-base`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="scroller-base"
  role="group"
  aria-label=""
  data-offset="0.5"
>
  <!-- Consumer provides content -->
</div>
```

## Keyboard

None (passive element)

## Accessibility

role="group" with aria-label; drop both when the content needs no name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
