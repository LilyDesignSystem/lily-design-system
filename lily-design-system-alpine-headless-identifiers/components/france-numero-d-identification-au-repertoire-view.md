# FranceNumeroDIdentificationAuRepertoireView

A read-only display of a France numéro d'identification au répertoire (NIR) unique national healthcare identifier.

- HTML tag: `<span>`
- CSS class: `france-numero-d-identification-au-repertoire-view`

## Markup

The markup to copy, as the package ships it.

```html
<span class="france-numero-d-identification-au-repertoire-view"
  ><span class="screen-reader-span">Numéro d'identification au répertoire (NIR)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
