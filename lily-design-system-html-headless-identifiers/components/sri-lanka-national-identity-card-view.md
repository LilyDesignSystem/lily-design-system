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
  ><span class="screen-reader-span">National Identity Card (NIC) number </span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

7-8 digits plus a Modulus-11 check character (0-9 or K).
