# NederlandBurgerserviceNummerInput

An input for entering Netherlands's Burgerservicenummer (BSN).

- HTML tag: `<input>`
- CSS class: `nederland-burgerservice-nummer-input`

## Usage

```html
<input
  class="nederland-burgerservice-nummer-input"
  type="text"
  aria-label="Citizen Service Number"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="nederland-burgerservice-nummer-input"
  type="text"
  aria-label="Citizen Service Number"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

9-digit number issued via the Personal Records Database (BRP); validated with a variant of the eleven-test (Luhn) algorithm
