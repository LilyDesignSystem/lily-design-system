# PeruDocumentoNacionalDeIdentidadView

A read-only display of Peru's Documento Nacional de Identidad (DNI).

- HTML tag: `<span>`
- CSS class: `peru-documento-nacional-de-identidad-view`

## Usage

```html
<span class="peru-documento-nacional-de-identidad-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="peru-documento-nacional-de-identidad-view"
  ><span class="screen-reader-span">Documento Nacional de Identidad (DNI)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Eight digits, the Código Único de Identificación (CUI), often followed by a hyphen and a check character (10117410-2). The check character is a digit or a letter: multiply the eight digits by the weights 3, 2, 7, 6, 5, 4, 3, 2, sum them and take the remainder modulo 11, r; the digit is "65432110987"[r] and the letter "KJIHGFEDCBA"[r], and either is accepted.
