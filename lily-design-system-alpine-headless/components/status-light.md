# StatusLight

A small colored dot status indicator paired with a status label.

- HTML tag: `<span>`
- CSS class: `status-light`

## Markup

The markup to copy, as the package ships it.

```html
<span
  class="status-light"
  data-variant="neutral"
  role="status"
>
  <span
    class="status-light-dot"
    aria-hidden="true"
  ></span>
  <span class="status-light-label"></span>
</span>
```

## Keyboard

None (passive element)

## Accessibility

role="status" announces dynamic updates; the dot is

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
