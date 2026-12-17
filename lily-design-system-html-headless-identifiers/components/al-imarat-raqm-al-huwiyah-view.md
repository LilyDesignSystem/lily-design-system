# AlImaratRaqmAlHuwiyahView

A read-only display of the United Arab Emirates' Emirates ID number.

- HTML tag: `<span>`
- CSS class: `al-imarat-raqm-al-huwiyah-view`

## Usage

```html
<span class="al-imarat-raqm-al-huwiyah-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="al-imarat-raqm-al-huwiyah-view"
  ><span class="screen-reader-span">Emirates ID number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Fifteen digits, written 784-YYYY-NNNNNNN-C: 784 (the country's ISO numeric code), four digits that are usually but not always the year of birth, a seven-digit serial and a check digit. Vendors document a Luhn check over the fifteen digits; the issuer does not publish it, so treat a failure as a warning.
