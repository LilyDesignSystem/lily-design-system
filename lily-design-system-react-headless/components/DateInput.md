# DateInput

A date input provides a headless native HTML date input element with accessible labelling via `aria-label`. It is a minimal wrapper for `<input type="date">` that leverages the browser's built-in date picker for date selection.

This component is useful in forms where users need to enter a calendar date. The value is stored in ISO 8601 `YYYY-MM-DD` format. It supports min and max constraints to restrict the allowable date range, and integrates with controlled component patterns for reactive form state.

## Implementation Notes

- Renders a single `<input type="date">` element with no wrapper
- Uses `aria-label` for accessible naming instead of a visible `<label>` element
- Supports controlled component usage for the `value` prop
- The browser provides the native date picker UI
- Spreads `restProps` onto the input element for consumer extensibility

## Props

- A visible label or `aria-labelledby` can name the control. If neither is available, supply `label`.
- Omit `value` for native editing. Use `defaultValue` for the initial value and form reset. For controlled use, update `value` with the string received by `onChange`. Use `YYYY-MM-DD` strings.
- `min`: string (default: undefined) -- minimum allowed date in YYYY-MM-DD format
- `max`: string (default: undefined) -- maximum allowed date in YYYY-MM-DD format
- `required`: boolean (default: false) -- whether the input is required for form submission
- `disabled`: boolean (default: false) -- whether the input is disabled
- `...restProps`: unknown -- additional attributes spread onto the input element

## Usage

```tsx
<DateInput
  label="Birth date"
  value={value}
  onChange={setValue}
/>
```

```tsx
<DateInput
  label="Deadline"
  value={value}
  onChange={setValue}
  min="2024-01-01"
  max="2024-12-31"
/>
```

```tsx
<DateInput
  label="Start date"
  value={value}
  onChange={setValue}
  required
  disabled={isLocked}
/>
```

## Keyboard Interactions

- Tab: Moves focus to and from the date input (native browser behavior)
- Arrow keys: Navigate within the date picker fields (native browser behavior)
- Enter: Opens or confirms the date picker (native browser behavior)

## ARIA

- `aria-label={label}` -- provides an accessible name for the date input since there is no visible `<label>` element

## References

- MDN date input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/date
