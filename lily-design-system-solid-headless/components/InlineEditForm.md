# InlineEditForm

An inline edit form that wraps inline editing functionality in a `<form>` element, providing submit and cancel semantics with keyboard support. The form is only rendered when the editing prop is true. Useful for editing records in place, such as updating profiles, renaming items, or modifying settings.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the form.
- `editing` — boolean, default false. Whether the form is in edit mode; bindable.
- `onSubmit` — (event: Event) => void, default undefined. Callback when the form is submitted.
- `onCancel` — () => void, default undefined. Callback when editing is cancelled.
- `closeOnSubmit` — boolean, default true. With false, a submit does not call `onChange(false)`: the form stays open for a fresh draft, or keeps a value the caller rejected (tasks.md P96-T16).
- `children` — JSX.Element, required. Form content (inputs, buttons, etc.).
- `...restProps` — additional HTML attributes spread onto the `<form>` element.

## Usage

```tsx
<InlineEditForm
  label="Edit profile"
  editing={editing}
  onChange={setEditing}
  onSubmit={save}
>
  <input name="name" />
  <button type="submit">Save</button>
</InlineEditForm>
```

```tsx
<InlineEditForm
  label="Edit profile"
  editing={editing}
  onChange={setEditing}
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
  editing={editing}
  onChange={setEditing}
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
    onClick={() => setEditing(false)}
  >
    Cancel
  </button>
</InlineEditForm>
```

## Keyboard

- Enter: submits the form (native behavior), exits edit mode, calls onSubmit
- Escape: cancels editing, exits edit mode, calls onCancel

## Accessibility

- aria-label provides the accessible name for the form
- tabindex="-1" allows programmatic focus management

## Internationalization

- The label prop accepts any string; consumers provide localized text
- All button and input labels come from consumer-provided children

## References

- WAI-ARIA Form Role: https://www.w3.org/WAI/ARIA/apd/roles/form/
