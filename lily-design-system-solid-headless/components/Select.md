# Select

A headless wrapper around the native HTML `<select>` element for choosing one option from a dropdown list. The consumer provides `<option>` elements as children, giving full control over available choices. Commonly used in forms for selecting countries, categories, statuses, or other predefined values.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `value` — string, default "". Currently selected value; bindable with value + onChange.
- `required` — boolean, default false. Whether the select is required for form submission.
- `disabled` — boolean, default false. Whether the select is disabled.
- `children` — JSX.Element, required. `<option>` elements to render inside the select.
- `...restProps` — additional HTML attributes spread onto the `<select>`.

## Usage

```tsx
<Select
  label="Country"
  value={value}
  onChange={setValue}
>
  <option value="us">United States</option>
</Select>
```

```tsx
<Select
  label="Priority"
  value={priority}
  onChange={setPriority}
  required
>
  <option value="">Select priority...</option>
  <option value="low">Low</option>
  <option value="high">High</option>
</Select>
```

```tsx
<Select
  label="Status"
  value={status}
  onChange={setStatus}
  disabled={isReadOnly}
>
  <option value="active">Active</option>
  <option value="inactive">Inactive</option>
</Select>
```

## Keyboard

- Tab: moves focus to/from the select (native browser behavior)
- Space/Enter: opens the dropdown list (native browser behavior)
- Arrow Up/Down: navigates through options (native browser behavior)
- Escape: closes the dropdown list (native browser behavior)
- Home/End: jumps to first/last option (native browser behavior)
- Type-ahead: typing characters jumps to matching options (native browser behavior)

## Accessibility

- aria-label provides an accessible name since there is no visible `<label>` element
- Native `<select>` has implicit combobox/listbox role with built-in semantics

## Internationalization

- The label prop externalizes the accessible name for localization
- Option text is provided by the consumer via children prop

## References

- MDN select element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select
