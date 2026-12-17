# InlineEditForm

An inline edit form wraps inline editing functionality in a `<form>` element, providing submit and cancel semantics with keyboard support. It is useful for editing records in place, such as updating a user profile, renaming an item, or modifying settings without navigating to a separate page.

The form is only rendered when the `editing` prop is true. Submitting the form automatically exits edit mode and calls the `onsubmit` callback. Pressing Escape cancels editing and calls the `oncancel` callback. This pattern gives consumers full control over the edit lifecycle.

## Implementation Notes

- Conditionally renders a `<form>` only when `editing` is true
- Two-way binding of `editing` with `v-model:editing`
- Calls `event.preventDefault()` on submit to allow consumer-controlled save logic
- Sets `editing` to `false` on both submit and Escape key press
- Sets `tabindex="-1"` on the form to allow programmatic focus management
- Escape key handler calls the `oncancel` callback

## Props

- `label`: string (required) -- accessible name for the form, applied as `aria-label`
- `editing`: boolean (default: false) -- whether the form is in edit mode, bindable via `v-model:editing`
- `onsubmit`: (event: SubmitEvent) => void (default: undefined) -- callback when the form is submitted
- `oncancel`: () => void (default: undefined) -- callback when editing is cancelled
- `closeOnSubmit`: boolean (default: `true`) -- whether a submit leaves edit mode. With `false` the form stays open and `editing` is the caller's to change: inline creation starts a fresh draft in the same field, and a value the caller rejects stays as typed (tasks.md P96-T16)
- default slot (required) -- form content (inputs, buttons, etc.)

## Events

- `cancel` — emitted when Escape cancels editing, after the `oncancel` callback. `@cancel` and `:oncancel` both work; bind one of them.

## Usage

```vue
<InlineEditForm label="Edit profile" v-model:editing="editing" :onsubmit="save">
  <input
    name="name"
    :value="name"
  />
  <button type="submit">Save</button>
</InlineEditForm>
```

```vue
<InlineEditForm label="Rename item" v-model:editing="editing" :onsubmit="rename" :oncancel="revert">
  <input
    name="title"
    :value="title"
  />
  <button type="submit">OK</button>
  <button
    type="button"
    @click="editing = false">Cancel</button
  >
</InlineEditForm>
```

## Keyboard Interactions

- Enter: submits the form (native form behavior), exits edit mode, calls `onsubmit`
- Escape: cancels editing, exits edit mode, calls `oncancel`

## ARIA

- `aria-label={label}` -- provides an accessible name for the form

## References

- WAI-ARIA Form Role: https://www.w3.org/WAI/ARIA/apd/roles/form/
