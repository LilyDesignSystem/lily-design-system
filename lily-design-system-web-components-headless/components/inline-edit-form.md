# InlineEditForm

A `<form>` wrapper for inline editing of content, shown only while `editing` is present. Unlike the framework ports (which literally mount/unmount the `<form>`), this always builds the inner `<form>` once and toggles it with the `hidden` content attribute — equivalent for both the accessibility tree and visual rendering (a hidden element is not exposed to assistive technology), without repeatedly relocating children between a detached holder and the live DOM.

- Element: `<lily-inline-edit-form>`

## Usage

From the Storybook story, `components/inline-edit-form.stories.ts`.

```html
<lily-inline-edit-form
  label="Edit profile"
  editing
  ><input
    name="name"
    value="Ada Lovelace"
  /><button type="submit">Save</button></lily-inline-edit-form
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `editing` — presence-based boolean; bindable. Controls visibility.
- `close-on-submit` — `"false"` keeps the form open after a submit, so `editing` is the caller's to remove: inline creation starts a fresh draft in the same field, and a value the caller rejects stays as typed (tasks.md P96-T16). Absent, or any other value, closes it (the default).
- `...rest` — spread onto the `<form>`.

The native `<form>` "submit" default is prevented so the consumer can implement save logic without a page navigation, and `editing` reverts; the still-dispatched, bubbling "submit" event is the onSubmit callback's equivalent. Escape cancels: it reverts `editing` and fires a bubbling, composed "lily-cancel" CustomEvent (the onCancel callback's equivalent, since a plain DOM event has no return value to carry a callback-style API).

## Keyboard

Enter submits (native `<form>` behaviour); Escape cancels.

## References

- `components/inline-edit-form/index.md` (canonical contract)
