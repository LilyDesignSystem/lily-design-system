# TagInputDiv

A group holding the consumer's tags and a text field that adds to them. When the user types a value and presses Enter, the component calls the onAdd callback with the trimmed text and clears the field. The tags are the consumer's: it keeps the collection and renders it as children, with its own remove buttons.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the group and the field, via aria-label.
- `value` — string, default "". Current input text; bindable with value + onChange.
- `onAdd` — (value: string) => void | boolean, optional. Callback fired when Enter is pressed with non-empty trimmed value. Return false to reject it: `onChange("")` is not called, so the field keeps the text (tasks.md P96-T16).
- `disabled` — boolean, default false. Whether the field is disabled.
- `placeholder, name, required` — set on the field.
- `inputAttributes` — object, optional. More attributes for the inner field, such as `id`, `autocomplete`, `maxlength`, `inputmode` or `aria-describedby`.
- `parse` — (text: string) => string[], optional. Splits text into tags, such as on commas and line breaks. Enter then adds every tag, and a paste that splits into more than one adds them all; rejected tags stay in the field.
- `children` — JSX.Element, optional. The tags so far.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<TagInputDiv
  label="Add tag"
  value={value}
  onChange={setValue}
  onAdd={(tag) => setTags([...tags, tag])}
/>
```

```tsx
<TagInputDiv
  label="Add skill"
  value={value}
  onChange={setValue}
  onAdd={(skill) => setSkills([...skills, skill])}
/>
```

## Keyboard

- Enter: when the field has a non-empty trimmed value, calls onAdd and clears the field. With no text it stays a normal Enter, which submits a surrounding form. Enter during an IME composition confirms the composition, so it adds nothing.

## Accessibility

- role="group" with aria-label={label} names the tags and the field together
- aria-label={label} names the text field

## Internationalization

- The label prop accepts any translated string
- No hardcoded user-facing strings

## References

- WAI-ARIA textbox role: https://www.w3.org/TR/wai-aria-1.2/#textbox
