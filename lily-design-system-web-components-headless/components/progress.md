# Progress

A single native `<progress>`, no wrapper. Indeterminate (browser-animated) when `value` is absent; determinate as a fraction of `max` otherwise.

- Element: `<lily-progress>`

## Usage

From the Storybook story, `components/progress.stories.ts`.

```html
<lily-progress
  label="Upload progress"
  value="40"
></lily-progress>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — optional; omit for an indeterminate progress bar.
- `max` — default 100.

## References

- `components/progress/index.md` (canonical contract)
