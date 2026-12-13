# IranKodEMelliInput

An input for entering Iran's National Code (Kod-e Melli).

- HTML tag: `<input>`
- CSS class: `iran-kod-e-melli-input`

## Usage

```html
<input
  class="iran-kod-e-melli-input"
  type="text"
  aria-label="National Code (Kod-e Melli)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="iran-kod-e-melli-input"
  type="text"
  aria-label="National Code (Kod-e Melli)"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Ten digits whose last digit is a check digit. The first nine digits are multiplied by 10,9,8,7,6,5,4,3,2 and summed; with r the sum's Modulus-11 remainder, the check digit is r when r is less than 2, otherwise 11 minus r. A number whose ten digits are all the same is never valid.
