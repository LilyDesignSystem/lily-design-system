# TransferList

A dual list box for moving items between two lists.

- HTML tag: `<div>`
- CSS class: `transfer-list`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="transfer-list"
  role="group"
  aria-label=""
  x-data="lilyTransferList()"
  x-bind="group"
>
  <section
    class="transfer-list-source"
    aria-label=""
  >
    <!-- Consumer provides the source list (typically a listbox) -->
  </section>
  <div class="transfer-list-actions">
    <!-- Consumer provides the move buttons, each marked data-transfer-to="target" or "source" -->
  </div>
  <section
    class="transfer-list-target"
    aria-label=""
  >
    <!-- Consumer provides the target list (typically a listbox) -->
  </section>
</div>
```

## Keyboard

None of its own: the consumer's listboxes and move buttons have the keys. After a move, focus stays on a move button marked data-transfer-to while it still has work, and follows the items into that list when the move disables it

## Accessibility

role="group" with aria-label; the source and target are `<section>`s with aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
