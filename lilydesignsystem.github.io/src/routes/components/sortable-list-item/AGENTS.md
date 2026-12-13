# SortableListItem

## Metadata

- Component: sortable-list-item
- PascalCase: SortableListItem
- Description: one item in a sortable list, with move up and move down buttons
- Purpose: One item of a sortable list, with the two buttons that move it.
- Status: experimental — added 2026-12-09; not yet exercised with a screen reader
- HTML tag: <li>
- CSS class: .sortable-list-item
- Interactive: yes

## Key Behaviors

- `sortable-list` renders an `<ol>`; each `sortable-list-item` renders an `<li>` with the consumer's content, then `sortable-list-item-up` and `sortable-list-item-down` buttons
- Moving is done with buttons, never only by dragging (WCAG 2.5.7), and needs no pointer
- In the framework catalogs the item reports the move and the consumer reorders its own list; focus is kept on the button
- In Web Components, HTML, Nunjucks and Alpine the list moves the `<li>` itself, updates the ends and dispatches `move`

## ARIA

- A native `<ol>` named by `label`, so the position of each item is announced
- Each item's move buttons are native buttons whose names say which item they move
- At an end, the button that cannot move is `aria-disabled="true"`, not `disabled`, so it keeps focus
- No live region is built in: announce the new position with `status`, in the consumer's words

## Keyboard

- Tab: move to each item's move-up and move-down buttons
- Enter or Space on a move button: move the item one place; focus stays on that button, so pressing again keeps moving it
- Enter or Space on move to the top or move to the bottom (when given): move the item to that end; focus stays on the button

## Props

- `moveUpLabel`: string (required) -- the move-up button's name, naming the item, such as "Move Milk up"
- `moveDownLabel`: string (required) -- the move-down button's name, such as "Move Milk down"
- `moveFirstLabel`: string (optional) -- the move-to-the-top button's name, such as "Move Milk to the top"; without it there is no such button. The button (`sortable-list-item-first`) comes before move up. Web Components: `move-first-label`. Blazor: `MoveFirstLabel`
- `moveLastLabel`: string (optional) -- the move-to-the-bottom button's name; without it there is no such button. The button (`sortable-list-item-last`) comes after move down. Web Components: `move-last-label`. Blazor: `MoveLastLabel`
- `first`: boolean (default: false) -- the item is first, so its move-up (and move-to-the-top) button is `aria-disabled`
- `last`: boolean (default: false) -- the item is last, so its move-down (and move-to-the-bottom) button is `aria-disabled`
- `onMoveUp`, `onMoveDown`, `onMoveFirst`, `onMoveLast`: callbacks (optional) -- move the item in the consumer's own list. Angular: `moveUp`, `moveDown`, `moveFirst` and `moveLast` outputs. Vue: the same four events. Blazor: `OnMoveUp`, `OnMoveDown`, `OnMoveFirst` and `OnMoveLast`. Web Components, HTML, Nunjucks and Alpine: the list moves the item itself and dispatches `move` (detail: `{from, to}`)
- `children`: slot (required) -- the item's content
- `...restProps`: unknown -- additional attributes spread onto the `<li>`

## Controls inside an item

An item may hold its own controls, such as a text field and a "Remove" button, before its move buttons. The list takes no keys
of its own, so typing, arrow keys and Home and End in a field work as usual, and Tab goes through the item's controls in order.

When the consumer removes an item, it moves focus so it never falls to `<body>` (WCAG 2.4.3):

1. to the same control in the next item (its "Remove" button);
2. if the last item was removed, to that control in the new last item;
3. if the list is now empty, to the control that adds an item, or the list's heading.

Name each control with the item it belongs to ("Remove question 2"), and say what happened in a polite `status`. Example:
`/appointment-questions` in the SvelteKit app, checked by `e2e/appointment-questions.spec.ts`.

## Acceptance Criteria

- [ ] Renders <li> with class="sortable-list-item"
- [ ] Every move works from the keyboard, with no dragging
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- Not yet checked with a screen reader.
- No dragging: a consumer can add pointer dragging on top, as long as the buttons stay.
- The new position is not announced by the component; pair it with `status` and say it in the consumer's language (WCAG 4.1.3).
- Without `moveFirstLabel` and `moveLastLabel`, moving an item to the top of a long list takes a press per place; give both for a long list.

### Disabled controls

At an end the move button is `aria-disabled="true"` and does nothing; it is never `disabled`, which would drop focus from the button just used.

## References

- Documentation: index.md
- CSS class: .sortable-list-item in css-style-sheet-template.css
- WCAG 2.2, 2.5.7 Dragging Movements: https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements
