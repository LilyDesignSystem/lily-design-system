# GhanaCardPersonalIdentificationNumberView

A read-only display of Ghana's Ghana Card PIN.

- HTML tag: `<span>`
- CSS class: `ghana-card-personal-identification-number-view`

## Usage

```html
<span class="ghana-card-personal-identification-number-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="ghana-card-personal-identification-number-view"
  ><span class="screen-reader-span">Ghana Card PIN </span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

7-8 digits plus a Modulus-11 check character (0-9 or K).
