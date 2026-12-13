# HongKongIdentityCardInput

An input for entering Hong Kong's Identity Card Number.

- HTML tag: `<input>`
- CSS class: `hong-kong-identity-card-input`

## Usage

```html
<input
  class="hong-kong-identity-card-input"
  type="text"
  aria-label="Hong Kong Identity Card Number"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="hong-kong-identity-card-input"
  type="text"
  aria-label="Hong Kong Identity Card Number"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

One or two letters, six digits and a check digit in parentheses, such as A123456(3). The check digit is 0 to 9 or A. Each letter counts as A=10 to Z=35, and a single letter is preceded by a space counted as 36; the eight values are multiplied by 9,8,7,6,5,4,3,2 and summed, and the check digit is 11 minus the sum's Modulus-11 remainder (0 when the remainder is 0, and A when the result is 10).
