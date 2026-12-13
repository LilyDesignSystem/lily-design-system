# SchweizAhvNummerInput

An input for entering Switzerland's AHV-Nummer / Numéro AVS.

- HTML tag: `<input>`
- CSS class: `schweiz-ahv-nummer-input`

## Usage

```html
<input
  class="schweiz-ahv-nummer-input"
  type="text"
  aria-label="AHV-Nummer / Numéro AVS"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="schweiz-ahv-nummer-input"
  type="text"
  aria-label="AHV-Nummer / Numéro AVS"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

Thirteen digits, displayed as 756.NNNN.NNNN.NN, always beginning with the country prefix 756. It is a valid EAN-13 barcode number: the final digit is an EAN-13 check digit computed over the twelve preceding digits (alternating-position weights of 1 and 3). Replaced the old 11-digit AHV card number on 1 July 2008.
