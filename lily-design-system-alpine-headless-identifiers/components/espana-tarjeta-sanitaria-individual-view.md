# EspanaTarjetaSanitariaIndividualView

A read-only display of an España Tarjeta Sanitaria Individual (TSI) unique national healthcare identifier.

- HTML tag: `<span>`
- CSS class: `espana-tarjeta-sanitaria-individual-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="espana-tarjeta-sanitaria-individual-view"
  ><span class="screen-reader-span">TSI&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
