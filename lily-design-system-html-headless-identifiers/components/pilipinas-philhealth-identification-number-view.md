# PilipinasPhilhealthIdentificationNumberView

A read-only display of the Philippines' PhilHealth Identification Number (PIN).

- HTML tag: `<span>`
- CSS class: `pilipinas-philhealth-identification-number-view`

## Usage

```html
<span class="pilipinas-philhealth-identification-number-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="pilipinas-philhealth-identification-number-view"
  ><span class="screen-reader-span">PhilHealth Identification Number (PIN)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Twelve-digit number assigned by the Philippine Health Insurance Corporation (PhilHealth) to every enrolled member, commonly displayed grouped as NN-NNNNNNNNN-N. No published check-digit algorithm; correctness is confirmed against PhilHealth's own membership records.
