# TaiwanGuominShenfenzhengTongyiBianhaoView

A read-only display of Taiwan's National Identification Card Number.

- HTML tag: `<span>`
- CSS class: `taiwan-guomin-shenfenzheng-tongyi-bianhao-view`

## Usage

```html
<span class="taiwan-guomin-shenfenzheng-tongyi-bianhao-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="taiwan-guomin-shenfenzheng-tongyi-bianhao-view"
  ><span class="screen-reader-span">National Identification Card Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

One uppercase letter for the household-registration office, then nine digits. The first digit is 1 for a male and 2 for a female citizen (8 or 9 for a foreign resident), and the last digit is a check digit. The letter is converted to a two-digit number (A=10, B=11 and so on in the official order A-H, J-N, P-V, X, Y, W, Z, I, O), the eleven resulting digits are multiplied by the weights 1,9,8,7,6,5,4,3,2,1,1, and the sum must be a multiple of 10.
