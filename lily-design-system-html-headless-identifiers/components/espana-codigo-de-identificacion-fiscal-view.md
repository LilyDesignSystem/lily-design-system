# EspanaCodigoDeIdentificacionFiscalView

A read-only display of Spain's Código de Identificación Fiscal (CIF).

- HTML tag: `<span>`
- CSS class: `espana-codigo-de-identificacion-fiscal-view`

## Usage

```html
<span class="espana-codigo-de-identificacion-fiscal-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="espana-codigo-de-identificacion-fiscal-view"
  ><span class="screen-reader-span">Tax Identification Code&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

9 characters: 8 numbers and a control letter (the letters I, Ñ, O, and U are not used)
