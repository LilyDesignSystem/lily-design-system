# Meter

A single native `<meter>`, with the value as fallback text content for browsers that render no visual gauge.

- Element: `<lily-meter>`

## Usage

From the Storybook story, `components/meter.stories.ts`.

```html
<lily-meter
  label="Disk usage"
  value="72"
></lily-meter>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — REQUIRED. The current measured value.
- `min`, `max` — default 0 and 100.
- `low`, `high`, `optimum` — optional threshold hints.

## References

- `components/meter/index.md` (canonical contract)
