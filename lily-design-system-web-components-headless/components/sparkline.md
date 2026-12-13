# Sparkline

A `<span role="img">` container for a small inline chart. The consumer supplies the actual visualization (SVG, canvas, etc.) as light-DOM children; this component contributes only the semantic container and the accessible name — same shape as Figure, adapted to a `<span>` for inline placement (e.g. within a table cell or a sentence).

- Element: `<lily-sparkline>`

## Usage

From the Storybook story, `components/sparkline.stories.ts`.

```html
<lily-sparkline label="Revenue trend over past 7 days"
  ><svg viewBox="0 0 100 20"><polyline points="0,20 20,10 40,15 60,5 80,12 100,2"></polyline></svg
></lily-sparkline>
```

## Attributes

- `label` — REQUIRED. Accessible name describing the sparkline data, via aria-label.
- `...rest` — spread onto the `<span>`.

## References

- `components/sparkline/index.md` (canonical contract)
- WAI-ARIA img role: https://www.w3.org/TR/wai-aria-1.2/#img
