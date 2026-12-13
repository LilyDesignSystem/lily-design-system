# Statistic

A numeric value display with title, prefix, and suffix. Renders a `<div role="group">`; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element. The consumer is responsible for formatting the value as a string (number formatting, localisation).

- Element: `<lily-statistic>`

## Usage

From the Storybook story, `components/statistic.stories.ts`.

```html
<lily-statistic
  title="Revenue"
  value="2,400"
  prefix="$"
  suffix="K"
></lily-statistic>
```

## Attributes

- `title` — REQUIRED. Statistic label/heading.
- `value` — REQUIRED. Pre-formatted value text.
- `label` — optional; aria-label override (defaults to "{title}: {value}").
- `prefix` — optional. Text before the value (e.g. a currency symbol).
- `suffix` — optional. Text after the value (e.g. a unit or "%").

## References

- `components/statistic/index.md` (canonical contract)
- Ant Design Statistic: https://ant.design/components/statistic
