# Toast

A brief auto-dismissing notification message.

- HTML tag: `<div>`
- CSS class: `toast`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="toast"
  role="status"
  aria-live="polite"
  aria-label=""
>
  <!-- Consumer provides content -->
</div>
```

## Keyboard

none: a live region

## Accessibility

role="status" with aria-live="polite"; use role="alert" with aria-live="assertive" for an urgent one. The consumer owns the lifecycle

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
