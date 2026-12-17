# NederlandBurgerserviceNummerView

A read-only display of Netherlands's Burgerservicenummer (BSN).

- HTML tag: `<span>`
- CSS class: `nederland-burgerservice-nummer-view`

## Usage

```html
<span class="nederland-burgerservice-nummer-view">value-here</span>
```

## Markup

The markup to copy, as the package ships it.

```html
<span class="nederland-burgerservice-nummer-view"
  ><span class="screen-reader-span">Citizen Service Number&nbsp;</span></span
>
```

## Keyboard

None (passive element)

## Accessibility

a visible caption names the value, or the screen-reader-span does. A plain span cannot take aria-label

## Format

9-digit number issued via the Personal Records Database (BRP); validated with a variant of the eleven-test (Luhn) algorithm
