# Question

A question is anything that asks for information, invites a response, tests knowledge, etc.

- HTML tag: `<div>`
- CSS class: `question`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="question"
  role="group"
  aria-label=""
>
  <!-- Consumer provides content -->
</div>
```

## Keyboard

None (passive element)

## Accessibility

role="group" with aria-label; drop both when the content needs no name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
