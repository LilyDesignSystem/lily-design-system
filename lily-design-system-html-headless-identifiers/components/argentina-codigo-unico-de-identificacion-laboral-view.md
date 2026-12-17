# ArgentinaCodigoUnicoDeIdentificacionLaboralView

A read-only display of Argentina's Codigo Unico de Identificacion Laboral (CUIL).

- HTML tag: `<span>`
- CSS class: `argentina-codigo-unico-de-identificacion-laboral-view`

## Usage

```html
<span class="argentina-codigo-unico-de-identificacion-laboral-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="argentina-codigo-unico-de-identificacion-laboral-view"
  ><span class="screen-reader-span">Código Único de Identificación Laboral (CUIL)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

XX-NNNNNNNN-X: prefix, 8-digit DNI, Modulus-11 check digit.
