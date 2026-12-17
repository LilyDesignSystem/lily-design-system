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
  ><span class="screen-reader-span">Cedula de Identidad Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Ten digits: a two-digit province code (01 to 24, or 30 for those born abroad), a third digit below 6 for a natural person, six more digits, and a check digit. The first nine digits are multiplied alternately by 2 and 1 (starting with 2), subtracting 9 from any product above 9, and the check digit brings the sum to the next multiple of 10.
