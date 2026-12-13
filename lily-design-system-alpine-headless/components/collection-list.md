# CollectionList

A compact list of multiple related items such as articles or events.

- HTML tag: `<ul>`
- CSS class: `collection-list`

## Markup

The markup to copy, as the package ships it.

```html
<ul
  class="collection-list"
  aria-label=""
>
  <!-- Consumer provides <li class="collection-list-item"> children -->
</ul>
```

## Keyboard

None (passive list; inner links are focusable as usual)

## Accessibility

The native `<ul>` conveys list semantics. An optional aria-label provides an accessible name for the collection.

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
