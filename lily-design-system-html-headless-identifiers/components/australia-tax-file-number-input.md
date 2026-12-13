# AustraliaTaxFileNumberInput

An input for entering Australia's Tax File Number (TFN).

- HTML tag: `<input>`
- CSS class: `australia-tax-file-number-input`

## Usage

```html
<input
  class="australia-tax-file-number-input"
  type="text"
  aria-label="Tax File Number (TFN)"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="australia-tax-file-number-input"
  type="text"
  aria-label="Tax File Number (TFN)"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Nine digits, written 123 456 782 (older numbers have eight). The digits are multiplied by the weights 1,4,3,7,5,8,6,9,10 and summed, and the sum must be a multiple of 11.
