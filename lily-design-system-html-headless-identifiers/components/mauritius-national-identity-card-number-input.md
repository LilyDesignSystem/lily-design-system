# MauritiusNationalIdentityCardNumberInput

An input for entering Mauritius's National Identity Card number.

- HTML tag: `<input>`
- CSS class: `mauritius-national-identity-card-number-input`

## Usage

```html
<input
  class="mauritius-national-identity-card-number-input"
  type="text"
  aria-label="National Identity Card number"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="mauritius-national-identity-card-number-input"
  type="text"
  aria-label="National Identity Card number"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.
