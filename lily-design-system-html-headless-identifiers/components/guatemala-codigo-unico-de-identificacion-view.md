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
  ><span class="screen-reader-span">Código Único de Identificación (CUI)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Thirteen digits, written 4-5-4 on the DPI card: eight assigned in sequence, one check digit, then two for the department and two for the municipality of birth (RENAP). RENAP does not publish the check-digit formula; open-source validators use weights 2 to 9 over the first eight digits, modulo 11, but that is not confirmed by the registry.
