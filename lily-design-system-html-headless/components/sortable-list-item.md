# SortableListItem

One item in a sortable list, with move up and move down buttons.

- HTML tag: `<li>`
- CSS class: `sortable-list-item`

## Usage

inside `<ol class="sortable-list">`; sortable-list.html's script moves it and keeps the ends right.

## Markup

The markup to copy, as the package ships it.

```html
<ol
  class="sortable-list"
  aria-label="Your priorities, most important first"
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

Tab to the move buttons; Enter or Space moves the item one place (sortable-list.html moves it)

## Accessibility

each button's aria-label names the item it moves; at an end the button is aria-disabled="true"

## Optional

a .sortable-list-item-first button before up and a .sortable-list-item-last button after down move the item to the top or the bottom ("Move Milk to the top"); they are aria-disabled at the ends like up and down.
