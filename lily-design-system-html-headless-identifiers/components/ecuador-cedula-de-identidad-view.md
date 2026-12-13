# EcuadorCedulaDeIdentidadView

A read-only display of Ecuador's Cedula de Identidad Number.

- HTML tag: `<span>`
- CSS class: `ecuador-cedula-de-identidad-view`

## Usage

```html
<span class="ecuador-cedula-de-identidad-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="ecuador-cedula-de-identidad-view"
  ><span class="screen-reader-span">Cedula de Identidad Number </span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

7-8 digits plus a Modulus-11 check character (0-9 or K).
