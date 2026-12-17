# PortugalNumeroDeIdentificacaoFiscalView

A read-only display of Portugal's Número de Identificação Fiscal (NIF).

- HTML tag: `<span>`
- CSS class: `portugal-numero-de-identificacao-fiscal-view`

## Usage

```html
<span class="portugal-numero-de-identificacao-fiscal-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="portugal-numero-de-identificacao-fiscal-view"
  ><span class="screen-reader-span">Tax Identification Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

9 digits; the leading digit(s) encode the kind of taxpayer (1-3 personal, 45 non-resident citizen, 5 legal person, etc.)
