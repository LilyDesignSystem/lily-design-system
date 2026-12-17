# IndonesiaNomorIndukKependudukanView

A read-only display of Indonesia's Nomor Induk Kependudukan (NIK).

- HTML tag: `<span>`
- CSS class: `indonesia-nomor-induk-kependudukan-view`

## Usage

```html
<span class="indonesia-nomor-induk-kependudukan-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="indonesia-nomor-induk-kependudukan-view"
  ><span class="screen-reader-span">Nomor Induk Kependudukan (NIK)&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Sixteen digits: region, date of birth (+40 to day for females), serial. No check digit.
