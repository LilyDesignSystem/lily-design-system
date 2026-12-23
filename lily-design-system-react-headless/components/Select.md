# Select

A select is a headless component that wraps the native HTML `<select>` element, providing a dropdown menu for choosing one option from a list. It is commonly used in forms for selecting a country, category, status, or any other value from a predefined set of choices.

The consumer provides `<option>` elements as children, giving full control over the available choices. The component uses `aria-label` for accessible naming and supports controlled component usage for the selected value.

## Implementation Notes

- Renders a single `<select>` element containing consumer-provided `<option>` children
- Uses `aria-label` for accessible naming instead of a visible `<label>` element
- Supports controlled component usage for the `value` prop
- Uses `ReactNode` for the `children` prop to render `<option>` elements
- Spreads `restProps` onto the select element for consumer extensibility

A nonblank `aria-label` overrides `label`. Omit both to use a visible HTML label. A blank override leaves the supplied label intact.

## Props

- A visible label or `aria-labelledby` can name the control. If neither is available, supply `label`.
- Use `defaultValue` to set the initial option and form reset value. Without it the browser selects the first available option. To control selection, update `value` with the string received by `onChange`.
- `required`: boolean (default: false) -- whether the select is required for form submission
- `disabled`: boolean (default: false) -- whether the select is disabled
- `children`: ReactNode (required) -- `<option>` elements to render inside the select
- `...restProps`: unknown -- additional attributes spread onto the select element

## Usage

```tsx
<Select
  label="Language"
  name="language"
  defaultValue="es"
>
  <option value="en">English</option>
  <option value="es">Spanish</option>
</Select>
```

```tsx
<Select
  label="Country"
  value={value}
  onChange={setValue}
>
  <option value="us">United States</option>
  <option value="uk">United Kingdom</option>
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
  <option value="medium">Medium</option>
  <option value="high">High</option>
</Select>
```

```tsx
<Select
  label="Status"
  value={value}
  onChange={setValue}
  disabled={isReadOnly}
>
  <option value="active">Active</option>
  <option value="inactive">Inactive</option>
</Select>
```

## Keyboard Interactions

- Tab: Moves focus to and from the select element (native browser behavior)
- Space/Enter: Opens the dropdown list when focused (native browser behavior)
- Arrow Up/Down: Navigates through options (native browser behavior)
- Escape: Closes the dropdown list (native browser behavior)
- Home/End: Jumps to first/last option (native browser behavior)
- Type-ahead: Typing characters jumps to matching options (native browser behavior)

## ARIA

- `aria-label={label}` -- provides an accessible name for the select element since there is no visible `<label>` element
- The `<select>` element implicitly has `role="combobox"` or `role="listbox"` depending on the browser, with built-in accessible semantics

## References

- MDN select element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select
