# ReviewDate

A headless review date component that renders a semantic `<time>` element with a machine-readable datetime attribute and human-readable display text via a children prop. Commonly used in dashboards, compliance tracking, audit logs, and scheduling interfaces where dates must be both human-readable and machine-parseable.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Hidden text read before the date.
- `datetime` — string, required. Machine-readable date/time in ISO 8601 format.
- `children` — JSX.Element, required. Human-readable display text for the date.
- `...restProps` — additional HTML attributes spread onto the `<time>`.

## Usage

```tsx
<ReviewDate
  label="Next review"
  datetime="2025-06-15"
>
  June 15, 2025
</ReviewDate>
```

```tsx
<ReviewDate
  label="Last audit"
  datetime={isoDate}
>
  {formattedDate}
</ReviewDate>
```

```tsx
<ReviewDate
  label="Due date"
  datetime="2025-12-31"
  data-urgency="high"
>
  Dec 31, 2025
</ReviewDate>
```

## Keyboard

- None — this is an informational display, not an interactive element.

## Accessibility

- Semantic `<time>` element provides machine-readable date context
- hidden text from `label` gives context beyond the visible text
- The datetime attribute enables browsers and assistive technology to parse dates
- WCAG 2.2 AAA: properly labeled with semantic time element

## Internationalization

- The label prop externalizes the accessible label string
- The children prop allows localized date formatting
- The datetime attribute uses ISO 8601, which is locale-independent

## References

- HTML `<time>` element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/time
- ISO 8601 Date Format: https://en.wikipedia.org/wiki/ISO_8601
