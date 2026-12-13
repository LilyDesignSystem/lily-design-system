# StatusLight

A small colored dot status indicator paired with a status label. Wraps a real `<span role="status">`; the consumer's variant selects a data attribute for styling, and the label is always the accessible content (the dot is aria-hidden — colour alone is never the indicator, WCAG 1.4.1).

- Element: `<lily-status-light>`

## Usage

From the Storybook story, `components/status-light.stories.ts`.

```html
<lily-status-light
  variant="positive"
  label="Active"
></lily-status-light>
```

## Attributes

- `variant` — "neutral" | "informative" | "positive" | "notice" | "negative" | "active" | "inactive", default "neutral". Exposed as data-variant.
- `label` — REQUIRED. Status text (e.g. "Active", "Offline").

## References

- `components/status-light/index.md` (canonical contract)
- Adobe Spectrum Status Light: https://spectrum.adobe.com/page/status-light/
- WCAG 1.4.1 Use of Color: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color
