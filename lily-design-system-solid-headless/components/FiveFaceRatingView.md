# FiveFaceRatingView

A read-only five-face rating display that shows a text label corresponding to a rating value from 1 to 5. This is the display-only companion to FiveFaceRatingRadioGroup, used for showing previously submitted ratings in summaries, review lists, or dashboard displays. Renders a span with role="img" and the face label text.

## Props

- `class` — string, optional. CSS class name.
- `value` — number, required. Rating value (1-5) to display.
- `label` — string, required. Accessible description via aria-label.
- `labels` — string[], default ["1", "2", "3", "4", "5"] (no English default; pass words, e.g. ["Very bad", …, "Very good"]). Text labels for each face.
- `...restProps` — additional HTML attributes spread onto the span.

## Usage

```tsx
<FiveFaceRatingView
  value={4}
  label="Good rating"
/>
```

```tsx
<FiveFaceRatingView
  value={3}
  label="Okay rating"
/>
```

```tsx
<FiveFaceRatingView
  value={5}
  label="Excellent"
  labels={["Terrible", "Poor", "Fair", "Great", "Excellent"]}
/>
```

## Keyboard

- None — this is a passive, read-only display element

## Accessibility

- role="img" indicates the span represents a visual/graphic element (the face rating)
- aria-label provides the full rating description for screen readers
- data-value attribute exposes the numeric value for consumer CSS or testing

## Internationalization

- All text content comes through the labels and label props; no hardcoded user-facing strings

## References

- WAI-ARIA img role: https://www.w3.org/WAI/ARIA/apd/roles/img/
