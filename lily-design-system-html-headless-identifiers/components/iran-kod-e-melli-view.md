# IranKodEMelliView

A read-only display of Iran's National Code (Kod-e Melli).

- HTML tag: `<span>`
- CSS class: `iran-kod-e-melli-view`

## Usage

```html
<span class="iran-kod-e-melli-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="iran-kod-e-melli-view"
  ><span class="screen-reader-span">National Code (Kod-e Melli) </span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

7-8 digits plus a Modulus-11 check character (0-9 or K).
