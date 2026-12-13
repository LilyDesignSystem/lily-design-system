# GuatemalaCodigoUnicoDeIdentificacionView

A read-only display of Guatemala's Código Único de Identificación (CUI).

- HTML tag: `<span>`
- CSS class: `guatemala-codigo-unico-de-identificacion-view`

## Usage

```html
<span class="guatemala-codigo-unico-de-identificacion-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="guatemala-codigo-unico-de-identificacion-view"
  ><span class="screen-reader-span">Código Único de Identificación (CUI) </span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

7-8 digits plus a Modulus-11 check character (0-9 or K).
