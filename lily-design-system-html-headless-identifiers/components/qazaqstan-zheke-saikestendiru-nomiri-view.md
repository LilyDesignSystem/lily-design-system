# QazaqstanZhekeSaikestendiruNomiriView

A read-only display of Kazakhstan's Individual Identification Number (IIN).

- HTML tag: `<span>`
- CSS class: `qazaqstan-zheke-saikestendiru-nomiri-view`

## Usage

```html
<span class="qazaqstan-zheke-saikestendiru-nomiri-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="qazaqstan-zheke-saikestendiru-nomiri-view"
  ><span class="screen-reader-span">Individual Identification Number (IIN)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Twelve digits: the date of birth as YYMMDD, a digit for century and sex, a four-digit serial and a check digit. The check digit is the sum of the first eleven digits times the weights 1 to 11, modulo 11; if that is 10, repeat with the weights 3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2, and if it is 10 again the number is not issued.
