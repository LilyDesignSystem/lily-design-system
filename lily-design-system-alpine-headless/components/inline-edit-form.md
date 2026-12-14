# InlineEditForm

A form wrapper for inline editing of content.

- HTML tag: `<form>`
- CSS class: `inline-edit-form`

## Markup

The markup to copy, as the package ships it.

```html
<div x-data="lilyInlineEditForm()">
  <button
    class="inline-edit-form-edit"
    x-bind="editButton"
  >
    <!-- Consumer provides edit label -->
  </button>
  <form
    class="inline-edit-form"
    aria-label=""
    hidden
    x-bind="form"
  >
    <input
      name="title"
      aria-label=""
    />
    <button type="submit"><!-- Consumer provides save label --></button>
  </form>
</div>
```

## Keyboard

Enter submits and leaves edit mode; Escape cancels and leaves edit mode

## Accessibility

aria-label names the form; the form is tabindex -1 and takes focus when it opens

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
