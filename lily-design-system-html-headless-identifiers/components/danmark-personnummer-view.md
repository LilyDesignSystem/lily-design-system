# DanmarkPersonnummerView

A read-only display of Denmark's Personnummer (CPR-nummer) (CPR).

- HTML tag: `<span>`
- CSS class: `danmark-personnummer-view`

## Usage

```html
<span class="danmark-personnummer-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="danmark-personnummer-view"
  ><span class="screen-reader-span">Personal Identity Code&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

10 digits in the format DDMMYYXXXX where the first 6 are the date of birth (DDMMYY)
