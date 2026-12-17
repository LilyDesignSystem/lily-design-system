# MalaysiaKadPengenalanView

A read-only display of Malaysia's MyKad Number (NRIC).

- HTML tag: `<span>`
- CSS class: `malaysia-kad-pengenalan-view`

## Usage

```html
<span class="malaysia-kad-pengenalan-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="malaysia-kad-pengenalan-view"
  ><span class="screen-reader-span">MyKad Number (NRIC)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Twelve digits, usually written YYMMDD-PB-NNNG: the date of birth (year, month, day), a two-digit code for the place of birth (a state or a country), and a four-digit serial whose last digit is odd for a male and even for a female. There is no check digit.
