# SortableList

An ordered list the person can reorder with move up and move down buttons, without dragging.

- HTML tag: `<ol>`
- CSS class: `sortable-list`

## Markup

The markup to copy, as the package ships it.

```html
<ol
  class="sortable-list"
  aria-label="Your priorities"
  x-data="lilySortableList()"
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
    >
      Move Milk down
    </button>
  </li>
  <li class="sortable-list-item">
    Eggs
    <button
      type="button"
      class="sortable-list-item-up"
      aria-label="Move Eggs up"
    >
      Move Eggs up
    </button>
    <button
      type="button"
      class="sortable-list-item-down"
      aria-label="Move Eggs down"
      aria-disabled="true"
    >
      Move Eggs down
    </button>
  </li>
</ol>
```

## Keyboard

Tab to each item's move buttons; Enter or Space moves the item one place and focus stays on the button

## Accessibility

an `<ol>` named by aria-label; each move button names its item; the ends are aria-disabled="true"

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
