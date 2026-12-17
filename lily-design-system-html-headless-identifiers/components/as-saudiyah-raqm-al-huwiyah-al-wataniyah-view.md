# AsSaudiyahRaqmAlHuwiyahAlWataniyahView

A read-only display of Saudi Arabia's National Identification Number.

- HTML tag: `<span>`
- CSS class: `as-saudiyah-raqm-al-huwiyah-al-wataniyah-view`

## Usage

```html
<span class="as-saudiyah-raqm-al-huwiyah-al-wataniyah-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="as-saudiyah-raqm-al-huwiyah-al-wataniyah-view"
  ><span class="screen-reader-span">National Identification Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Ten digits. The first digit is 1 for a Saudi citizen and 2 for a resident (the iqama number), and the last digit is a check digit under the Luhn algorithm: counting from the right, every second digit is doubled (subtracting 9 when the result exceeds 9), and the total must be a multiple of 10.
