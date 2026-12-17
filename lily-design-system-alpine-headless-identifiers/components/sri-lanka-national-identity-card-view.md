# SriLankaNationalIdentityCardView

A read-only display of Sri Lanka's National Identity Card (NIC) number.

- HTML tag: `<span>`
- CSS class: `sri-lanka-national-identity-card-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="sri-lanka-national-identity-card-view"
  ><span class="screen-reader-span">National Identity Card (NIC) number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
