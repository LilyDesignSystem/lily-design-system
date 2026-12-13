# MauritiusNationalIdentityCardNumberView

A read-only display of Mauritius's National Identity Card number.

- HTML tag: `<span>`
- CSS class: `mauritius-national-identity-card-number-view`

## Usage

```html
<span class="mauritius-national-identity-card-number-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="mauritius-national-identity-card-number-view"
  ><span class="screen-reader-span">National Identity Card number </span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

7-8 digits plus a Modulus-11 check character (0-9 or K).
