# SortableListItem

One item in a sortable list, with move up and move down buttons.

- HTML tag: `<li>`
- CSS class: `sortable-list-item`

## Markup

The markup to copy, as the package ships it.

```html
<ol
  class="sortable-list"
  aria-label="Your priorities"
>
  <li class="sortable-list-item">
    Milk
    <button
      type="button"
      class="sortable-list-item-up"
      aria-label="Move Milk up"
      aria-disabled="true"
    >
      Move Milk up
    </button>
    <button
      type="button"
      class="sortable-list-item-down"
      aria-label="Move Milk down"
      aria-disabled="true"
    >
      Move Milk down
    </button>
  </li>
</ol>
```

## Keyboard

Tab to the move buttons; Enter or Space moves the item one place (the enclosing sortable-list moves it)

## Accessibility

each move button names its item; at an end the button is aria-disabled="true". Optional: a .sortable-list-item-first button before up and a .sortable-list-item-last button after down move the item to the top or the bottom

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
