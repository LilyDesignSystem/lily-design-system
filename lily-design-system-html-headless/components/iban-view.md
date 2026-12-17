# IbanView

A read-only display of an International Bank Account Number (IBAN).

- HTML tag: `<span>`
- CSS class: `iban-view`

## Usage

```html
<span class="iban-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="iban-view"><span class="screen-reader-span">IBAN&nbsp;</span></span>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Up to 34 letters and digits: a two-letter country code, two check digits, then the national account number
