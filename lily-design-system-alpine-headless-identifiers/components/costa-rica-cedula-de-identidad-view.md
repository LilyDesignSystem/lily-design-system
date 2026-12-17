# CostaRicaCedulaDeIdentidadView

A read-only display of Costa Rica's Cédula de Identidad.

- HTML tag: `<span>`
- CSS class: `costa-rica-cedula-de-identidad-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="costa-rica-cedula-de-identidad-view"
  ><span class="screen-reader-span">Cédula de Identidad&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
