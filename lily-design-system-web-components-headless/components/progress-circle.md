# ProgressCircle

A circular progress indicator: a `<div role="progressbar">` with full ARIA value attributes, intended for CSS-driven radial rendering. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-progress-circle>`

## Usage

From the Storybook story, `components/progress-circle.stories.ts`.

```html
<lily-progress-circle
  label="Upload progress"
  value="75"
  ><span>75%</span></lily-progress-circle
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — default 0.
- `min` — default 0.
- `max` — default 100.
- `...rest` — spread naturally, since the host IS the rendered element.

## References

- `components/progress-circle/index.md` (canonical contract)
- MDN role="progressbar": https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/progressbar_role
