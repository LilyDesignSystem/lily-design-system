# EestiIsikukoodView

A read-only display of Estonia's Isikukood (IK).

- HTML tag: `<span>`
- CSS class: `eesti-isikukood-view`

## Usage

```html
<span class="eesti-isikukood-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="eesti-isikukood-view"
  ><span class="screen-reader-span">Personal Identification Code&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

11 digits in the form GYYMMDDSSSC: G is sex and century (odd male, even female; 1-2 19th c., 3-4 20th c., 5-6 21st c.), SSS distinguishes persons born the same day, C is a checksum
