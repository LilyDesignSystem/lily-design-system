# InputWithMask

An input displaying a format mask placeholder for the user to fill in.

- HTML tag: `<div>`
- CSS class: `input-with-mask`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="input-with-mask"
  data-mask=""
>
  <span
    class="input-with-mask-display"
    aria-hidden="true"
  >
    <!-- Consumer renders the mask string here as a decorative overlay/placeholder -->
  </span>
  <input
    class="input-with-mask-control"
    type="text"
    aria-label=""
    value=""
  />
</div>
```

## Keyboard

Native `<input type="text">` keyboard behavior

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
