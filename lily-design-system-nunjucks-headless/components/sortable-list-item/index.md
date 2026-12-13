# SortableListItem

one item in a sortable list, with move up and move down buttons

- `sortable-list` renders an `<ol>`; each `sortable-list-item` renders an `<li>` with the consumer's content, then `sortable-list-item-up` and `sortable-list-item-down` buttons
- Moving is done with buttons, never only by dragging (WCAG 2.5.7), and needs no pointer
- In the framework catalogs the item reports the move and the consumer reorders its own list; focus is kept on the button
- In Web Components, HTML, Nunjucks and Alpine the list moves the `<li>` itself, updates the ends and dispatches `move`

## Props

- `moveUpLabel`: string (required) -- the move-up button's name, naming the item, such as "Move Milk up"
- `moveDownLabel`: string (required) -- the move-down button's name, such as "Move Milk down"
- `moveFirstLabel`: string (optional) -- the move-to-the-top button's name, such as "Move Milk to the top"; without it there is no such button (`sortable-list-item-first`, before move up)
- `moveLastLabel`: string (optional) -- the move-to-the-bottom button's name; without it there is no such button (`sortable-list-item-last`, after move down)
- `first`: boolean (default: false) -- the item is first, so its move-up button is `aria-disabled`
- `last`: boolean (default: false) -- the item is last, so its move-down button is `aria-disabled`
- `onMoveUp`, `onMoveDown`: callbacks (optional) -- move the item in the consumer's own list. Angular: `moveUp` and `moveDown` outputs. Blazor: `OnMoveUp` and `OnMoveDown`. Web Components, HTML, Nunjucks and Alpine: the list moves the item itself and dispatches `move` (detail: `{from, to}`)
- `children`: slot (required) -- the item's content
- `...restProps`: unknown -- additional attributes spread onto the `<li>`

## Usage

Load `components/sortable-list/sortable-list.js` and call `autoInit()`; it moves the items and dispatches `move`.

```njk
{% from "components/sortable-list/macro.njk" import sortableList %}
{% from "components/sortable-list-item/macro.njk" import sortableListItem %}
{% call sortableList({ label: "Your priorities, most important first" }) %}
  {% for item in items %}
    {{ sortableListItem({ text: item.name, moveUpLabel: "Move " + item.name + " up",
       moveDownLabel: "Move " + item.name + " down", first: loop.first, last: loop.last }) }}
  {% endfor %}
{% endcall %}
```

## Keyboard

- Tab: move to each item's move-up and move-down buttons
- Enter or Space on a move button: move the item one place; focus stays on that button, so pressing again keeps moving it
