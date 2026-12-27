# SearchInput

An input for entering a search query `<input type="search">`.

- HTML tag: `<input>`
- CSS class: `search-input`

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="search-input"
  type="search"
  aria-label=""
  x-data
  x-lily-search-input
/>
```

## Keyboard

Escape clears text that is there, and keeps a dialog or popup around the field open; on an empty field it passes through. Otherwise standard text input keys.

## Accessibility

the search input's implicit searchbox role, aria-label for accessible name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
