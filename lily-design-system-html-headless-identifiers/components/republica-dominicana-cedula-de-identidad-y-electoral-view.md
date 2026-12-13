# RepublicaDominicanaCedulaDeIdentidadYElectoralView

A read-only display of the Dominican Republic's Cédula de Identidad y Electoral.

- HTML tag: `<span>`
- CSS class: `republica-dominicana-cedula-de-identidad-y-electoral-view`

## Usage

```html
<span class="republica-dominicana-cedula-de-identidad-y-electoral-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="republica-dominicana-cedula-de-identidad-y-electoral-view"
  ><span class="screen-reader-span">Cédula de Identidad y Electoral </span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

7-8 digits plus a Modulus-11 check character (0-9 or K).
