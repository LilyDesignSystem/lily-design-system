# ColombiaCedulaDeCiudadaniaView

A read-only display of Colombia's Cedula de Ciudadania Number.

- HTML tag: `<span>`
- CSS class: `colombia-cedula-de-ciudadania-view`

## Usage

```html
<span class="colombia-cedula-de-ciudadania-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="colombia-cedula-de-ciudadania-view"
  ><span class="screen-reader-span">Cedula de Ciudadania Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Six to ten digits, usually written with dots as thousands separators (1.020.304.050). Newer cards carry the ten-digit Número Único de Identificación Personal (NUIP). There is no check digit.
