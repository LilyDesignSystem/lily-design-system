# BangladeshNationalIdentityCardView

A read-only display of Bangladesh's National ID (NID) number.

- HTML tag: `<span>`
- CSS class: `bangladesh-national-identity-card-view`

## Usage

```html
<span class="bangladesh-national-identity-card-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="bangladesh-national-identity-card-view"
  ><span class="screen-reader-span">National ID (NID) number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Three lengths are in use: 13 digits on the older laminated cards, 17 digits (the 13-digit number with the four-digit year of birth in front) and 10 digits on the smart card since 2016, nine of them random and the last a check digit whose algorithm is not published. Accept all three lengths.
