# SlovenskoPasView

A read-only display of Slovakia's Pas.

- HTML tag: `<span>`
- CSS class: `slovensko-pas-view`

## Usage

```html
<span class="slovensko-pas-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="slovensko-pas-view"
  ><span class="screen-reader-span">Slovak Passport&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

9 characters in the format XXNNNNNNN: 2 block letters and 7 digits; valid for 10 years
