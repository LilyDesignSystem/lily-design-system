# HongKongIdentityCardView

A read-only display of Hong Kong's Identity Card Number.

- HTML tag: `<span>`
- CSS class: `hong-kong-identity-card-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="hong-kong-identity-card-view"
  ><span class="screen-reader-span">Hong Kong Identity Card Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
