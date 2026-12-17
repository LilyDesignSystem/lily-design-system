# YisraelTeudatZehutView

A read-only display of Israel's Teudat Zehut (תעודת זהות).

- HTML tag: `<span>`
- CSS class: `yisrael-teudat-zehut-view`

## Usage

```html
<span class="yisrael-teudat-zehut-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="yisrael-teudat-zehut-view"
  ><span class="screen-reader-span">Teudat Zehut (תעודת זהות)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Nine digits (left-padded with zeros when shorter), with the ninth a Luhn (Modulus-10) check digit: digits alternate between weights of 1 and 2 from the left, any doubled product over 9 has its own two digits summed, and the total must be a multiple of 10.
