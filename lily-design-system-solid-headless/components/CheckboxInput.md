# CheckboxInput

A minimal headless wrapper around the native HTML `<input type="checkbox">` element. Unlike the Checkbox component which includes a wrapping `<label>`, CheckboxInput uses aria-label for accessibility, giving consumers full control over label placement and visual presentation. Ideal for custom layouts where the label position, custom indicators, or complex form integration requires consumer control.

## Props

- `class` — string, optional. CSS class name.
- `checked` — boolean, default false, bindable. Whether the checkbox is checked.
- `label` — string, required. Accessible name applied via aria-label.
- `disabled` — boolean, default false. Whether the checkbox is disabled.
- `required` — boolean, default false. Whether the checkbox is required for form submission.
- `name` — string, optional. Form field name attribute.
- `id` — string, optional. Element id attribute.
- `value` — string, optional. Value attribute for form submission.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<CheckboxInput
  label="Accept terms"
  checked={checked}
  onChange={setChecked}
/>
```

```tsx
<CheckboxInput
  label="Subscribe to newsletter"
  checked={subscribed}
  onChange={setSubscribed}
  disabled={!hasEmail}
/>
```

```tsx
<CheckboxInput
  label="Required field"
  checked={checked}
  onChange={setChecked}
  required
  name="agree"
  value="yes"
/>
```

## Keyboard

- Space: Toggle the checkbox checked state (native browser behavior)
- Tab: Move focus to and from the checkbox (native browser behavior)

## Accessibility

- aria-label provides an accessible name since there is no visible `<label>` element
- Implicit checkbox role from `<input type="checkbox">`

## Internationalization

- Label text comes through the label prop; no hardcoded strings

## References

- MDN checkbox input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox
- WAI-ARIA Checkbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/
