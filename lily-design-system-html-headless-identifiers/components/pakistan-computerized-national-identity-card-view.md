# PakistanComputerizedNationalIdentityCardView

A read-only display of Pakistan's Computerized National Identity Card Number (CNIC).

- HTML tag: `<span>`
- CSS class: `pakistan-computerized-national-identity-card-view`

## Usage

```html
<span class="pakistan-computerized-national-identity-card-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="pakistan-computerized-national-identity-card-view"
  ><span class="screen-reader-span"
    >Computerized National Identity Card Number (CNIC)&nbsp;</span
  ></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Thirteen digits, written 12345-1234567-1: a five-digit locality code (province, division, district and tehsil), a seven-digit family number, and a final digit that is odd for a male and even for a female. There is no check digit.
