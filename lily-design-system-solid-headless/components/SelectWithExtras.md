# SelectWithExtras

A headless enhanced select that wraps a native `<select>` element with optional content areas before and after it. Allows consumers to place supplementary elements such as icons, flags, status indicators, or helper text alongside the select without breaking its accessibility. Preserves full native select behavior including keyboard navigation and form submission.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for the select via aria-label.
- `name`, `form` — strings, optional. The inner `<select>`'s submission name and owning form.
- `value` — string, default "". Currently selected value; bindable with value + onChange.
- `required` — boolean, default false. Whether the select is required for form validation.
- `disabled` — boolean, default false. Whether the select is disabled.
- `children` — JSX.Element, required. `<option>` elements for the select.
- `before` — JSX.Element, optional. Content rendered before the select element.
- `after` — JSX.Element, optional. Content rendered after the select element.
- `...restProps` — additional HTML attributes spread onto the wrapper `<div>`.

## Usage

```tsx
<SelectWithExtras
  label="Country"
  value={value}
  onChange={setValue}
>
  <option value="us">USA</option>
</SelectWithExtras>
```

```tsx
<SelectWithExtras
  label="Country"
  value={value}
  onChange={setValue}
  before={<span>Flag:</span>}
>
  <option value="us">USA</option>
  <option value="uk">United Kingdom</option>
</SelectWithExtras>
```

```tsx
<SelectWithExtras
  label="Unit"
  value={unit}
  onChange={setUnit}
  after={<span>selected</span>}
>
  <option value="kg">Kilograms</option>
  <option value="lb">Pounds</option>
</SelectWithExtras>
```

## Keyboard

- Tab: moves focus to the native select element
- Arrow Up/Down: navigates between options (native select behavior)
- Space/Enter: opens the dropdown (native select behavior)
- Escape: closes the dropdown (native select behavior)

## Accessibility

- aria-label on the `<select>` provides the accessible name
- Native `<select>` semantics are fully preserved

## Internationalization

- The label prop externalizes the accessible name for localization
- Before/after prop content is consumer-provided for localization

## References

- HTML `<select>` element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select
- WAI-ARIA Listbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/
