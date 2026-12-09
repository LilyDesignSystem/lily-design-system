# SortableList

an ordered list the person can reorder with move up and move down buttons, without dragging

- `sortable-list` renders an `<ol>`; each `sortable-list-item` renders an `<li>` with the consumer's content, then `sortable-list-item-up` and `sortable-list-item-down` buttons
- Moving is done with buttons, never only by dragging (WCAG 2.5.7), and needs no pointer
- In the framework catalogs the item reports the move and the consumer reorders its own list; focus is kept on the button
- In Web Components, HTML, Nunjucks and Alpine the list moves the `<li>` itself, updates the ends and dispatches `move`

## Props

- `label`: string (required) -- the list's name, such as "Your priorities, most important first"
- `children`: slot (required) -- the `sortable-list-item`s, in order
- `...restProps`: unknown -- additional attributes spread onto the `<ol>`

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
