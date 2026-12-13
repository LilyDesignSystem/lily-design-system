# ContentsLink

One table of contents link.

- HTML tag: `<a>`
- CSS class: `contents-link`

## Markup

The markup to copy, as the package ships it.

```html
<a
  class="contents-link"
  aria-label=""
  href=""
>
  <!-- Consumer provides content -->
</a>

<!-- With a count: the visible count sits inside the link, after the text. -->
<a
  class="contents-link"
  id="with-count"
  href="#address"
  data-count="3"
>
  Address
  <span class="contents-link-count">3 to do</span>
</a>
```

## Keyboard

Tab to focus, Enter to follow link

## Accessibility

aria-label for accessible name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
