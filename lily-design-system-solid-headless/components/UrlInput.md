# UrlInput

A headless URL input using the native HTML `<input type="url">` element, which provides built-in URL validation and may trigger URL-specific keyboard layouts on mobile devices. Commonly used in profile forms, link submission pages, and any context where users need to enter a valid web address. The browser's built-in validation ensures the entered value matches URL format.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `value` — string, default "". Bindable URL value; supports value + onChange.
- `required` — boolean, default false. Whether the field is required.
- `disabled` — boolean, default false. Whether the field is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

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

## Keyboard

- None beyond native text input behavior

## Accessibility

- aria-label={label} provides the accessible name since no visible label is associated

## Internationalization

- The label prop accepts any translated string
- No hardcoded user-facing strings

## References

- MDN input type="url": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/url
