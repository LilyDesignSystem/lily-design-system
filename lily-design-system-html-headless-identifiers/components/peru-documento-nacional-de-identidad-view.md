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
  ><span class="screen-reader-span">Documento Nacional de Identidad (DNI) </span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

7-8 digits plus a Modulus-11 check character (0-9 or K).
