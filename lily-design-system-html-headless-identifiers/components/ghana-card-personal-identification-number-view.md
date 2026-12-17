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
  ><span class="screen-reader-span">Ghana Card PIN&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

A three-letter prefix (GHA for citizens), a hyphen, a run of digits and a hyphen before a final check character (GHA-123456789-1). Sources disagree on the length of the digit run (eight, nine or ten), and the National Identification Authority does not publish the check-character algorithm, so check the prefix and shape, not the checksum.
