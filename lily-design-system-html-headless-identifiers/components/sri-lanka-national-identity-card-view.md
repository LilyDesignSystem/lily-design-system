# SriLankaNationalIdentityCardView

A read-only display of Sri Lanka's National Identity Card (NIC) number.

- HTML tag: `<span>`
- CSS class: `sri-lanka-national-identity-card-view`

## Usage

```html
<span class="sri-lanka-national-identity-card-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="sri-lanka-national-identity-card-view"
  ><span class="screen-reader-span">National Identity Card (NIC) number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve digits (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published.
