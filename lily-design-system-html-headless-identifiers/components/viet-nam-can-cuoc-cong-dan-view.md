# VietNamCanCuocCongDanView

A read-only display of Viet Nam's Citizen Identification Number (CCCD).

- HTML tag: `<span>`
- CSS class: `viet-nam-can-cuoc-cong-dan-view`

## Usage

```html
<span class="viet-nam-can-cuoc-cong-dan-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="viet-nam-can-cuoc-cong-dan-view"
  ><span class="screen-reader-span">Citizen Identification Number (CCCD)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Twelve digits: a three-digit code for the province or country of registration, one digit for gender and century of birth (0 male and 1 female for the 1900s, 2 male and 3 female for the 2000s, and so on in pairs), the last two digits of the year of birth, and six random digits. There is no published check digit.
