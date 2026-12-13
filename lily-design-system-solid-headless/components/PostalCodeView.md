# PostalCodeView

A headless display component that renders a postal or ZIP code as read-only text within a `<span>` element. Used to present postal code information in address displays, confirmation pages, shipping summaries, or any context where the value is not editable. Pairs with PostalCodeInput for the Input/View pattern.

## Props

- `class` — string, optional. CSS class name.
- `text` — string, default "". The postal code string to display.
- `...restProps` — additional HTML attributes spread onto the `<span>`.

## Usage

```tsx
<PostalCodeView text="90210" />
```

```tsx
<PostalCodeView text="SW1A 1AA" />
```

```tsx
<p>
  Your postal code: <PostalCodeView text={postalCode} />
</p>
```

## Keyboard

- None — this is a passive display element with no interactive behavior.

## Accessibility

- No ARIA attributes needed; the `<span>` renders inline text natively accessible to screen readers

## Internationalization

- The text prop is the only content; no hardcoded user-facing strings

## References

- MDN span element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/span
