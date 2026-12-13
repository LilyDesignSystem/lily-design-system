# TextInput

A headless single-line text input that wraps the native HTML `<input type="text">` element. Used for entering short text values such as names, titles, or other brief textual data. The component supports accessible labeling via aria-label and two-way data binding through a bindable value prop.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `value` — string, default "". Bindable text value; supports value + onChange.
- `required` — boolean, default false. Whether the field is required.
- `disabled` — boolean, default false. Whether the field is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<TextInput
  label="Full name"
  value={value}
  onChange={setValue}
/>
```

```tsx
<TextInput
  label="Email"
  value={email}
  onChange={setEmail}
  required
/>
```

```tsx
<TextInput
  label="Notes"
  value={notes}
  onChange={setNotes}
  disabled
/>
```

## Keyboard

- None beyond native input behavior -- standard text editing keys

## Accessibility

- aria-label={label} provides an accessible name since no visible `<label>` is included

## Internationalization

- The label prop accepts any translated string
- No hardcoded user-facing strings

## References

- MDN input type="text": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text
