# UruguayCedulaDeIdentidadView

A read-only display of Uruguay's Cedula de Identidad Number.

- HTML tag: `<span>`
- CSS class: `uruguay-cedula-de-identidad-view`

## Usage

```html
<span class="uruguay-cedula-de-identidad-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="uruguay-cedula-de-identidad-view"
  ><span class="screen-reader-span">Cedula de Identidad Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Six or seven digits plus a trailing check digit, written 1.234.567-2. The body is left-padded with zeros to seven digits, multiplied by the weights 2,9,8,7,6,3,4 and summed, and the check digit is the amount that brings the sum to the next multiple of 10 (0 when it already is one).
