# CollectionList

A compact list of multiple related items such as articles or events.

- HTML tag: `<ul>`
- CSS class: `collection-list`

## Usage

```html
<ul
  class="collection-list"
  aria-label="Recent articles"
>
  <li class="collection-list-item">…</li>
  <li class="collection-list-item">…</li>
</ul>
```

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
