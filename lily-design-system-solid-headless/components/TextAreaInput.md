# TextAreaInput

A headless multi-line text input that wraps the native HTML `<textarea>` element. Used for comments, messages, descriptions, feedback, code input, and any scenario where users need to enter extended text content. Unlike a single-line TextInput, TextAreaInput provides a larger, scrollable text area that supports multiple lines.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `value` — string, default "". Bindable text content; supports value + onChange.
- `rows` — number, default undefined. Number of visible text rows.
- `required` — boolean, default false. Whether the text-area-input is required.
- `disabled` — boolean, default false. Whether the text-area-input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<textarea>`.

## Usage

```tsx
<TextAreaInput
  label="Comments"
  value={value}
  onChange={setValue}
  rows={5}
/>
```

```tsx
<TextAreaInput
  label="Description"
  value={description}
  onChange={setDescription}
  required
/>
```

```tsx
<TextAreaInput
  label="Notes"
  value={value}
  onChange={setValue}
  disabled={isReadOnly}
/>
```

## Keyboard

- Tab: moves focus to and from the text-area-input (native behavior)
- Enter: inserts a new line (does not submit forms)
- All standard text editing keys function normally

## Accessibility

- aria-label={label} provides an accessible name since no visible `<label>` is included

## Internationalization

- The label prop accepts any translated string
- No hardcoded user-facing strings

## References

- MDN text-area-input element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/text-area-input
