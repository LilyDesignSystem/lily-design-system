# PolskaPeselView

A read-only display of Poland's PESEL.

- HTML tag: `<span>`
- CSS class: `polska-pesel-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="polska-pesel-view"><span class="screen-reader-span">PESEL&nbsp;</span></span>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
