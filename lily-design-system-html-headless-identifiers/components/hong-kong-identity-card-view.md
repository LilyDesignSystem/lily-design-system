# HongKongIdentityCardView

A read-only display of Hong Kong's Identity Card Number.

- HTML tag: `<span>`
- CSS class: `hong-kong-identity-card-view`

## Usage

```html
<span class="hong-kong-identity-card-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="hong-kong-identity-card-view"
  ><span class="screen-reader-span">Hong Kong Identity Card Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

One or two letters, six digits and a check digit in parentheses, such as A123456(3). The check digit is 0 to 9 or A. Each letter counts as A=10 to Z=35, and a single letter is preceded by a space counted as 36; the eight values are multiplied by 9,8,7,6,5,4,3,2 and summed, and the check digit is 11 minus the sum's Modulus-11 remainder (0 when the remainder is 0, and A when the result is 10).
