# RossiyaSnilsInput

An input for entering Russia's SNILS Individual Insurance Account Number.

- HTML tag: `<input>`
- CSS class: `rossiya-snils-input`

## Usage

```html
<input
  class="rossiya-snils-input"
  type="text"
  aria-label="СНИЛС (Strakhovoy Nomer Individualnogo Litsevogo Scheta)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="rossiya-snils-input"
  type="text"
  aria-label="СНИЛС (Strakhovoy Nomer Individualnogo Litsevogo Scheta)"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Eleven digits, NNN-NNN-NNN CC, a Modulus-101 check value over the first nine.
