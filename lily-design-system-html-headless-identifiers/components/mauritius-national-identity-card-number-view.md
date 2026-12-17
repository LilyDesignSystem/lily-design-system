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
  ><span class="screen-reader-span">National Identity Card number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.
