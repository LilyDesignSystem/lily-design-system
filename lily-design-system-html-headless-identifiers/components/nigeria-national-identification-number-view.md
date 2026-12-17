# NigeriaNationalIdentificationNumberView

A read-only display of Nigeria's National Identification Number (NIN).

- HTML tag: `<span>`
- CSS class: `nigeria-national-identification-number-view`

## Usage

```html
<span class="nigeria-national-identification-number-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="nigeria-national-identification-number-view"
  ><span class="screen-reader-span">National Identification Number (NIN)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Eleven digits issued by the National Identity Management Commission (NIMC). No check-digit algorithm is published, so only the length and digits can be checked.
