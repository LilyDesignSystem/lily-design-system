# Editable

An inline-editable text component that toggles between a read-only display and an input field for editing. The root is a `<div class="editable">`; in display mode it holds a native `<button type="button">` showing the value, in edit mode an `<input type="text">`. Enter confirms the edit and Escape cancels it; focus moves to the input on edit and back to the button on confirm or cancel.

Press Enter to save the draft or Escape to discard it. Both actions return focus to the display button. While composing text with an input method, these keys remain available to the input method. Disabling the component also disables an open editor.

## Props

- `class` — string, optional. CSS class name.
- `value` — string, default "". Current text value; bindable.
- `label` — string, required. Accessible name for the editable control.
- `editing` — boolean, default false. Whether the component is in edit mode; bindable.
- `disabled` — boolean, default false. Whether editing is disabled.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<Editable
  label="Name"
  value={value()}
  onValueChange={setValue}
/>
```

```tsx
<Editable
  label="Title"
  value={value()}
  onValueChange={setValue}
  editing={editing()}
  onEditingChange={setEditing}
/>
```

## Keyboard

- Enter or Space (display mode): activate edit mode (the native button's own keys)
- Enter (edit mode): confirm the edit and return to display mode
- Escape (edit mode): cancel the edit and return to display mode

## Accessibility

- a native `<button>` in display mode: focusable, with Enter and Space, no role to add
- aria-label provides the accessible name in both modes; in view mode it is "value, label" so the visible text is part of the name (WCAG 2.5.3 label in name)
- the button is disabled when `disabled` is true

## Internationalization

- The label prop accepts any string; consumers provide localized text

## References

- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
