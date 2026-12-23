# TextInput

A text input provides a single-line text field for entering short text values such as names, titles, or other brief textual data. It wraps the native HTML `<input type="text">` element with accessible labelling and two-way data binding.

This component is suitable for any form field requiring free-text entry. It supports required and disabled states and uses `aria-label` to ensure screen readers announce the field purpose. The controlled `value` prop enables reactive two-way data flow with the parent component.

A blank `aria-label` leaves the supplied label or visible HTML label in place. The input keeps `type="text"` when other attributes are forwarded.

## Implementation Notes

- Renders a native `<input type="text">` element
- Uses `aria-label` for accessible naming (no visible label element included; consumers can add their own)
- The `value` prop supports controlled component usage, enabling `value + onChange` in the parent
- Uses `value` and `onChange` props for controlled component usage
- Supports standard HTML form attributes: `required`, `disabled`
- Spreads `restProps` for consumer customization (e.g., `placeholder`, `maxlength`, `pattern`)

## Props

- A visible label or `aria-labelledby` can name the control. If neither is available, supply `label`.
- Omit `value` for native editing. Use `defaultValue` for the initial value and form reset. For controlled use, update `value` with the string received by `onChange`.
- `required`: boolean (default: `false`) -- whether the field is required
- `disabled`: boolean (default: `false`) -- whether the field is disabled
- `...restProps`: any additional HTML attributes spread onto the input

## Usage

```tsx
<TextInput
  label="Display name"
  name="displayName"
  defaultValue="Alex"
/>
```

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
  required={true}
/>
```

```tsx
<TextInput
  label="Notes"
  value={notes}
  onChange={setNotes}
  disabled={true}
/>
```

## Keyboard Interactions

None beyond native input behavior -- standard text editing keys (typing, backspace, selection, clipboard-copy-button shortcuts) are handled by the browser.

## ARIA

- `aria-label={label}` -- provides an accessible name for the input since no visible `<label>` element is included

## References

- MDN input type="text": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text
