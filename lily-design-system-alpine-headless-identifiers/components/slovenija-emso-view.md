# SlovenijaEmsoView

A read-only display of Slovenia's Enotna Matična Številka Občana (EMŠO).

- HTML tag: `<span>`
- CSS class: `slovenija-emso-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="slovenija-emso-view"
  ><span class="screen-reader-span">Unique Master Citizen Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
