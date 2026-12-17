# LatvijaPersonasKodsView

A read-only display of Latvia's Personas kods.

- HTML tag: `<span>`
- CSS class: `latvija-personas-kods-view`

## Usage

```html
<span class="latvija-personas-kods-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="latvija-personas-kods-view"
  ><span class="screen-reader-span">Personal Code&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

11 digits in the form DDMMYY-CZZZZ where the first 6 are the date of birth (DDMMYY) and C encodes the century (0 = 19th, 1 = 20th, 2 = 21st)
