# AlbaCommunityHealthIndexInput

An input for entering Scotland's Community Health Index (CHI).

- HTML tag: `<input>`
- CSS class: `alba-community-health-index-input`

## Usage

```html
<input
  class="alba-community-health-index-input"
  type="text"
  aria-label="Community Health Index"
  autocomplete="off"
/>
```

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="alba-community-health-index-input"
  type="text"
  aria-label="Community Health Index"
  autocomplete="off"
  spellcheck="false"
/>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

Implicit input role, aria-label for accessible name

## Format

10 digits encoding date of birth (DDMMYY) + two random digits + a sex digit (odd male, even female) + a Modulus-11 check digit
