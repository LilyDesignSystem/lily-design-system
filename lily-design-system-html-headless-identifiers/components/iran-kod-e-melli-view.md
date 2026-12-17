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
  ><span class="screen-reader-span">National Code (Kod-e Melli)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Ten digits whose last digit is a check digit. The first nine digits are multiplied by 10,9,8,7,6,5,4,3,2 and summed; with r the sum's Modulus-11 remainder, the check digit is r when r is less than 2, otherwise 11 minus r. A number whose ten digits are all the same is never valid.
