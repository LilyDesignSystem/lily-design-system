# ProgressBar

A `<div role="progressbar">` composition for cases where the native `<progress>` element does not provide enough styling control (compare with Progress). The custom element stands in for the div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element.

- Element: `<lily-progress-bar>`

## Usage

From the Storybook story, `components/progress-bar.stories.ts`.

```html
<lily-progress-bar
  label="Upload progress"
  value="40"
></lily-progress-bar>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — REQUIRED. Current value.
- `min` — default 0.
- `max` — default 100.

## References

- `components/progress-bar/index.md` (canonical contract)
