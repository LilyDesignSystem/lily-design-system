# UrlInput

A URL input is a UI/UX component that provides a text field specifically for entering web addresses. It uses the native HTML `<input type="url">` element, which provides built-in URL validation and may trigger URL-specific keyboard layouts on mobile devices. The component includes aria-label for accessibility and supports controlled value for two-way data binding, along with standard form attributes like required and disabled.

URL inputs are commonly used in profile forms, link submission pages, and any context where users need to enter a valid web address. The browser's built-in validation ensures the entered value matches URL format before form submission.

A blank `aria-label` leaves the supplied label or visible HTML label in place. The input keeps `type="url"` when other attributes are forwarded.

## Implementation Notes

- Renders a single `<input type="url">` element for semantic URL input with built-in validation
- The `value` prop supports controlled component usage with `value + onChange`
- The `aria-label` prop provides an accessible name since there is no visible `<label>` element
- Supports rest props via `...restProps` for extensibility (e.g., `id`, `name`, `placeholder`, `pattern`, `class`)
- Browser-native validation requires a valid URL format (including protocol) on form submission when `required` is set

## Props

- A visible label or `aria-labelledby` can name the control. If neither is available, supply `label`.
- Omit `value` for native editing. Use `defaultValue` for the initial value and form reset. For controlled use, update `value` with the string received by `onChange`.
- `required`: boolean (default: false) -- whether the field must be filled before form submission
- `disabled`: boolean (default: false) -- whether the input is disabled
- `...restProps`: spread onto the `<input>` element

## Usage

```tsx
<UrlInput
  label="Website URL"
  value={value}
  onChange={setValue}
/>
```

```tsx
<UrlInput
  label="Portfolio link"
  value={portfolioUrl}
  onChange={setPortfolioUrl}
  required
/>
```

## Keyboard Interactions

None beyond native text input behavior. The `<input type="url">` element supports standard text editing keys (typing, selection, clipboard-copy-button operations) natively.

## ARIA

- `aria-label={label}` -- provides the accessible name for the URL input since no visible label element is associated

## References

- MDN input type="url": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/url
