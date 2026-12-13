# TaskBar

A horizontal bar of task shortcuts or actions.

- HTML tag: `<div>`
- CSS class: `task-bar`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="task-bar"
  role="toolbar"
  aria-label=""
  x-lily-toolbar
>
  <!-- Consumer provides content -->
</div>
```

## Keyboard

ArrowLeft/ArrowRight move between the controls (wrapping), Home/End jump; one tab stop

## Accessibility

role="toolbar" with aria-label

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
