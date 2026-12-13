# TelInput

A headless telephone input using the native HTML `<input type="tel">` element. Provides accessible labeling via aria-label and browser autofill support via autocomplete="tel". Commonly used in contact forms, registration flows, and profile editors. Supports two-way data binding through a bindable value prop.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the input via aria-label.
- `value` — string, default "". Bindable telephone number value.
- `required` — boolean, default false. Whether the field is required for form submission.
- `disabled` — boolean, default false. Whether the field is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<TelInput
  label="Phone number"
  value={value}
  onChange={setValue}
/>
```

```tsx
<TelInput
  label="Mobile"
  value={value}
  onChange={setValue}
  required
/>
```

## Keyboard

- Native `<input type="tel">` keyboard behavior (Tab to focus, type to enter digits)

## Accessibility

- aria-label provides the accessible name for the input
- autocomplete="tel" enables browser and password manager autofill
- required and disabled states are conveyed to assistive technology

## Internationalization

- The label prop accepts any translated string
- No hardcoded user-facing strings

## References

- HTML tel input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/tel
