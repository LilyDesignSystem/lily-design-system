# Input

An input provides a headless text input field with accessible labeling and two-way value binding. It serves as the foundational form input component for text entry, supporting various HTML input types such as text, email, password, number, search, and more.

The component supports controlled value state, required and disabled attributes, and spreads additional props for full consumer control over the native `<input>` element.

## Implementation Notes

- Renders a single `<input>` element with the specified `type` attribute.
- Uses `aria-label` for accessible naming since there is no built-in visible `<label>` element.
- The `value` prop supports controlled component usage.
- The `type` prop defaults to `"text"` but accepts any valid HTML input type string.
- Supports native `required` and `disabled` attributes.
- Spreads `restProps` onto the `<input>` for consumer customization (e.g., `placeholder`, `maxlength`, `pattern`).

## Props

- `label`: string (required) -- accessible name applied via `aria-label`.
- `value`: string (default: `""`) -- controlled current input value.
- `type`: string (default: `"text"`) -- HTML input type attribute (e.g., `"text"`, `"email"`, `"password"`, `"number"`).
- `required`: boolean (default: `false`) -- whether the input is required for form submission.
- `disabled`: boolean (default: `false`) -- whether the input is disabled.
- `...restProps`: unknown -- additional attributes spread onto the `<input>` element.

## Usage

```tsx
<Input
  label="Search"
  value={value}
  onChange={setValue}
/>
```

```tsx
<Input
  label="Name"
  value={value}
  onChange={setValue}
  type="text"
  required
/>
```

```tsx
<Input
  label="Email address"
  value={value}
  onChange={setValue}
  type="email"
  required
  disabled={isSubmitting}
/>
```

## Keyboard Interactions

None -- this component uses the native `<input>` element, which provides built-in keyboard support (Tab to focus, standard text editing keys).

## ARIA

- `aria-label` -- provides an accessible name for the input when no visible label is present.

## References

- MDN Input element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input
- WAI-ARIA Forms: https://www.w3.org/WAI/tutorials/forms/
