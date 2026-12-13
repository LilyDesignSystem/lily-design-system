# EmailInput

A headless email input wrapping a native `<input type="email">` with accessible labeling. Provides a streamlined API for basic email collection with required and disabled state support.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `value` — string, default "". Current email value; bindable.
- `required` — boolean, default false. Whether the field is required.
- `disabled` — boolean, default false. Whether the field is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<EmailInput
  label="Your email"
  value={value}
  onChange={setValue}
/>
```

```tsx
<EmailInput
  label="Contact email"
  value={value}
  onChange={setValue}
  required
/>
```

## Keyboard

- None custom — keyboard behavior provided by the browser-native email input

## Accessibility

- aria-label provides the accessible name since no visible `<label>` is included
- Native `<input type="email">` provides built-in validation

## Internationalization

- The label prop accepts any string; consumers provide localized text

## References

- MDN input type="email": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/email
