# Button

A generic clickable button element.

- HTML tag: `<button>`
- CSS class: `button`

## Usage

A button that cannot be used yet, but that a keyboard user can still reach and hear why: `x-lily-disabled-focusable` with
`aria-disabled="true"`, not the native `disabled`. A click, Enter, Space and a form's implicit submission then do nothing.

```html
<form x-data="{ title: '' }">
  <input
    class="text-input"
    aria-label="Title"
    x-model="title"
  />
  <button
    class="button"
    type="submit"
    x-lily-disabled-focusable
    :aria-disabled="title ? null : 'true'"
    aria-describedby="publish-why"
  >
    Publish
  </button>
  <p id="publish-why">Add a title before you publish.</p>
</form>
```

## Markup

The markup to copy, as the package ships it.

```html
<button
  class="button"
  aria-label=""
>
  <!-- Consumer provides button content -->
</button>
```

## Keyboard

Tab to focus, Enter or Space to activate

## Accessibility

Implicit button role, aria-label for accessible name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
