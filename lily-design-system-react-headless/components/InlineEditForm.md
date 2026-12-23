# InlineEditForm

An inline edit form wraps inline editing functionality in a `<form>` element, providing submit and cancel semantics with keyboard support. It is useful for editing records in place, such as updating a user profile, renaming an item, or modifying settings without navigating to a separate page.

The caller controls `editing`. Submitting calls `onChange(false)` and then `onSubmit`. Set `closeOnSubmit={false}` to keep the draft open during validation. Cancelling the submit event in capture skips both callbacks.

Escape requests cancellation through `onChange(false)` and `onCancel`. The editor stays open while an input method is composing text or a key handler calls `preventDefault()`.

## Implementation Notes

- Conditionally renders a `<form>` only when `editing` is true
- Supports controlled component usage for the `editing` prop
- Calls `event.preventDefault()` on submit to allow consumer-controlled save logic
- Sets `tabindex="-1"` on the form to allow programmatic focus management
- Escape key handler calls the `onCancel` callback

## Props

- `label`: string (required) -- accessible name for the form, applied as `aria-label`
- `editing`: boolean (default: false) -- whether the form is in edit mode; controlled
- `onSubmit`: (event: SubmitEvent) => void (default: undefined) -- callback when the form is submitted
- `onCancel`: () => void (default: undefined) -- callback when editing is cancelled
- `closeOnSubmit`: boolean (default: `true`) -- whether a submit calls `onChange(false)`. With `false` the form stays open: inline creation starts a fresh draft in the same field, and a value the caller rejects stays as typed (tasks.md P96-T16)
- `children`: ReactNode (required) -- form content (inputs, buttons, etc.)

## Usage

```tsx
<InlineEditForm
  label="Edit profile"
  editing={isEditing}
  onChange={setIsEditing}
  onSubmit={save}
>
  <input
    name="name"
    value={name}
  />
  <button type="submit">Save</button>
</InlineEditForm>
```

```tsx
<InlineEditForm
  label="Rename item"
  editing={isEditing}
  onChange={setIsEditing}
  onSubmit={rename}
  onCancel={revert}
>
  <input
    name="title"
    value={title}
  />
  <button type="submit">OK</button>
  <button
    type="button"
    onClick={() => setIsEditing(false)}
  >
    Cancel
  </button>
</InlineEditForm>
```

## Keyboard Interactions

- Enter submits the form using native form behavior. By default, the form requests an exit before calling `onSubmit`.
- Escape requests an exit and calls `onCancel` unless a handler cancels the key or text composition is active.

## ARIA

- `aria-label={label}` -- provides an accessible name for the form

## References

- WAI-ARIA Form Role: https://www.w3.org/WAI/ARIA/apd/roles/form/
