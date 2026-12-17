# OsterreichSozialversicherungsnummerView

A read-only display of Austria's Sozialversicherungsnummer (SVNR).

- HTML tag: `<span>`
- CSS class: `osterreich-sozialversicherungsnummer-view`

## Usage

```html
<span class="osterreich-sozialversicherungsnummer-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="osterreich-sozialversicherungsnummer-view"
  ><span class="screen-reader-span">Sozialversicherungsnummer (SVNR)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Ten digits, displayed as NNNN DDMMYY. The first three digits are a serial number followed by a Modulus-11 check digit as the fourth digit; the remaining six digits encode date of birth (DDMMYY).
