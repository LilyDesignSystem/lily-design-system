# AustraliaTaxFileNumberView

A read-only display of Australia's Tax File Number (TFN).

- HTML tag: `<span>`
- CSS class: `australia-tax-file-number-view`

## Usage

```html
<span class="australia-tax-file-number-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="australia-tax-file-number-view"
  ><span class="screen-reader-span">Tax File Number (TFN)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Nine digits, written 123 456 782 (older numbers have eight). The digits are multiplied by the weights 1,4,3,7,5,8,6,9,10 and summed, and the sum must be a multiple of 11.
