# SlovenijaEmsoView

A read-only display of Slovenia's Enotna Matična Številka Občana (EMŠO).

- HTML tag: `<span>`
- CSS class: `slovenija-emso-view`

## Usage

```html
<span class="slovenija-emso-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="slovenija-emso-view"
  ><span class="screen-reader-span">Unique Master Citizen Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

13 digits: the first 7 are the date of birth (DDMMYYY), digits 8-9 the register, 10-12 a sex-and-serial component (000-499 male, 500-999 female), 13 a check digit
