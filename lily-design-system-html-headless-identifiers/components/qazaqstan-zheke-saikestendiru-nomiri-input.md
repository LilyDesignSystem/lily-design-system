# QazaqstanZhekeSaikestendiruNomiriInput

An input for entering Kazakhstan's Individual Identification Number (IIN).

- HTML tag: `<input>`
- CSS class: `qazaqstan-zheke-saikestendiru-nomiri-input`

## Usage

```html
<input
  class="qazaqstan-zheke-saikestendiru-nomiri-input"
  type="text"
  aria-label="Individual Identification Number (IIN)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="qazaqstan-zheke-saikestendiru-nomiri-input"
  type="text"
  aria-label="Individual Identification Number (IIN)"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Twelve digits: the date of birth as YYMMDD, a digit for century and sex, a four-digit serial and a check digit. The check digit is the sum of the first eleven digits times the weights 1 to 11, modulo 11; if that is 10, repeat with the weights 3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2, and if it is 10 again the number is not issued.
