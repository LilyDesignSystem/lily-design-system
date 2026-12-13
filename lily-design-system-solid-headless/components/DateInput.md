# DateInput

A headless native date input wrapping `<input type="date">` with accessible labelling via aria-label and a bindable value. The value is stored in ISO 8601 YYYY-MM-DD format. It supports min and max constraints to restrict the allowable date range. Useful in forms where users need to enter a calendar date with the browser's built-in date picker.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name applied via aria-label.
- `value` — string, default "". Bindable date string in YYYY-MM-DD format.
- `min` — string, default undefined. Minimum allowed date in YYYY-MM-DD format.
- `max` — string, default undefined. Maximum allowed date in YYYY-MM-DD format.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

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

## Keyboard

- Tab: Move focus to and from the date input (native browser behavior)
- Arrow keys: Navigate within the date picker fields (native browser behavior)
- Enter: Open or confirm the date picker (native browser behavior)

## Accessibility

- aria-label provides an accessible name since there is no visible `<label>` element

## Internationalization

- The label prop provides the accessible name; no hardcoded strings

## References

- MDN date input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/date
