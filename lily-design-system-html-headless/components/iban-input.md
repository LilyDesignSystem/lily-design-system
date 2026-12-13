# IbanInput

An input for entering an International Bank Account Number (IBAN).

- HTML tag: `<input>`
- CSS class: `iban-input`

## Usage

```html
<input
  class="iban-input"
  type="text"
  aria-label="IBAN"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="iban-input"
  type="text"
  aria-label="IBAN"
  autocomplete="off"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Up to 34 letters and digits: a two-letter country code, two check digits, then the national account number
